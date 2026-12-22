#!/usr/bin/env python3
import argparse
import base64
import hashlib
import json
import os
import re
import shlex
import subprocess
import tempfile
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from pathlib import Path


DEPLOYMENTS = {"backend": "portfolio-be", "frontend": "portfolio-fe"}
PRIVATE_DIR = Path(__file__).resolve().parents[3] / ".deploy-local" / "demo"


def resolve_amd64_digest(prefix, role, tag):
    credential_file = PRIVATE_DIR / "credentials" / "ghcr-read-token"
    credential = credential_file.read_text().strip()
    if not credential:
        raise SystemExit("The local GHCR read token file is empty.")
    owner, package = prefix.removeprefix("ghcr.io/").split("/")
    repository = f"{owner}/{package}-{role}"
    auth = base64.b64encode(f"{owner}:{credential}".encode()).decode()
    query = urlencode({"service": "ghcr.io", "scope": f"repository:{repository}:pull"})
    request = Request(f"https://ghcr.io/token?{query}", headers={"Authorization": f"Basic {auth}"})
    with urlopen(request, timeout=20) as response:
        token = json.load(response)["token"]

    accept = ", ".join(("application/vnd.oci.image.index.v1+json",
                        "application/vnd.docker.distribution.manifest.list.v2+json",
                        "application/vnd.oci.image.manifest.v1+json",
                        "application/vnd.docker.distribution.manifest.v2+json"))
    request = Request(f"https://ghcr.io/v2/{repository}/manifests/{tag}",
                      headers={"Authorization": f"Bearer {token}", "Accept": accept})
    with urlopen(request, timeout=20) as response:
        content = response.read()
        reported_digest = response.headers.get("Docker-Content-Digest")
    digest = "sha256:" + hashlib.sha256(content).hexdigest()
    if digest != reported_digest:
        raise SystemExit("The registry tag digest did not match the manifest contents.")

    manifest = json.loads(content)
    if "manifests" in manifest:
        platforms = [item.get("platform", {}) for item in manifest["manifests"]]
    else:
        config_digest = manifest["config"]["digest"]
        if not re.fullmatch(r"sha256:[a-f0-9]{64}", config_digest):
            raise SystemExit("GHCR returned an invalid image configuration digest.")
        request = Request(f"https://ghcr.io/v2/{repository}/blobs/{config_digest}",
                          headers={"Authorization": f"Bearer {token}"})
        with urlopen(request, timeout=20) as response:
            config = response.read()
        if "sha256:" + hashlib.sha256(config).hexdigest() != config_digest:
            raise SystemExit("The registry image configuration did not match its digest.")
        platforms = [json.loads(config)]
    if not any(item.get("os") == "linux" and item.get("architecture") == "amd64" for item in platforms):
        raise SystemExit(f"{role} {tag} has no Linux AMD64 image.")
    print(f"Verified {role}:{tag} at {digest}", flush=True)
    return digest


def rollout(host, profile, identity_file, output, roles, apply):
    remote_kubectl = ["minikube", "-p", profile, "kubectl", "--", f"--context={profile}", "--namespace=demo"]
    ssh = ["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10"]
    if identity_file:
        ssh += ["-o", "IdentitiesOnly=yes", "-i", str(identity_file)]

    def kubectl(*args, manifest=None, capture=False):
        return subprocess.run(
            [*ssh, host, shlex.join([*remote_kubectl, *args])],
            input=manifest, text=True, check=True, stdout=subprocess.PIPE if capture else None,
        ).stdout

    kubectl("get", "secret", "portfolio-registry", "-o", "name", capture=True)
    if "frontend" in roles:
        kubectl("get", "secret", "portfolio-demo-login", "-o", "name", capture=True)

    for role in roles:
        deployment = DEPLOYMENTS[role]
        record = json.loads(kubectl("get", "deployment", deployment, "-o", "json", capture=True))
        template = record["spec"]["template"]
        containers = template["spec"]["containers"]
        image = next((item["image"] for item in containers if item["name"] == deployment), None)
        if not image:
            raise SystemExit(f"Deployment {deployment} has no matching container; stopping.")
        if deployment == DEPLOYMENTS["backend"] and template["metadata"].get("labels", {}).get("app") != deployment:
            raise SystemExit("The backend Pod label does not match the reviewed Service selector; stopping.")
        print(f"Current {deployment} image: {image}", flush=True)

    existing_service = kubectl("get", "service", "backend", "--ignore-not-found", "-o", "json", capture=True)
    service = Path(__file__).with_name("backend-service.yaml").read_text()
    if existing_service:
        spec = json.loads(existing_service)["spec"]
        matches_backend = spec.get("selector") == {"app": "portfolio-be"}
        exposes_port = any(
            port["port"] == 31311 and port.get("targetPort", 31311) == 31311
            for port in spec["ports"]
        )
        if not (matches_backend and exposes_port and spec.get("type", "ClusterIP") == "ClusterIP"):
            raise SystemExit("The existing backend Service does not match the reviewed manifest; stopping.")
    else:
        if "backend" not in roles:
            raise SystemExit("The internal backend Service does not exist. Deploy the backend first.")
        kubectl("create", "-f", "-", "--dry-run=server", "-o", "name", manifest=service)

    for role in roles:
        deployment = DEPLOYMENTS[role]
        patch = (output / f"{role}.json").read_text()
        kubectl("patch", "deployment", deployment, "--type=strategic", "--patch-file=/dev/stdin",
                "--dry-run=server", "-o", "name", manifest=patch)

    if not apply:
        return

    if not existing_service:
        kubectl("create", "-f", "-", manifest=service)

    for role in roles:
        deployment = DEPLOYMENTS[role]
        patch = (output / f"{role}.json").read_text()
        kubectl("patch", "deployment", deployment, "--type=strategic", "--patch-file=/dev/stdin", manifest=patch)
        kubectl("rollout", "status", f"deployment/{deployment}", "--timeout=300s")


parser = argparse.ArgumentParser(description="Preview or apply the private demo rollout over SSH.")
parser.add_argument("prefix", help="Lowercase GHCR repository path")
parser.add_argument("backend_digest", nargs="?")
parser.add_argument("frontend_digest", nargs="?")
component_mode = parser.add_mutually_exclusive_group()
component_mode.add_argument("--frontend-only", metavar="TAG_OR_DIGEST", help="Roll out only the frontend image")
component_mode.add_argument("--backend-only", metavar="TAG_OR_DIGEST", help="Roll out only the backend image")
parser.add_argument("--ssh-host", help="Private SSH host alias for the Minikube machine")
parser.add_argument("--identity-file", type=Path, help="SSH private key path when the host alias does not select it")
parser.add_argument("--profile", default="minikube", help="Minikube profile and Kubernetes context")
mode = parser.add_mutually_exclusive_group()
mode.add_argument("--preflight", action="store_true", help="Check the namespace and run API server dry runs without applying")
mode.add_argument("--apply", action="store_true", help="Apply after explicit rollout approval and database backup review")
args = parser.parse_args()

component = r"[a-z0-9]+(?:[._-]+[a-z0-9]+)*"
if not re.fullmatch(rf"ghcr\.io/{component}/{component}", args.prefix):
    parser.error("Use a lowercase GHCR prefix such as ghcr.io/owner/portfolio-agenda.")
if (args.apply or args.preflight) and not args.ssh_host:
    parser.error("Pass the private --ssh-host explicitly with --preflight or --apply.")
if args.ssh_host and not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._-]*", args.ssh_host):
    parser.error("Use an SSH host alias made of letters, numbers, dots, underscores or hyphens.")
if args.identity_file and not args.identity_file.expanduser().is_file():
    parser.error("The SSH identity file does not exist.")
if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._-]*", args.profile):
    parser.error("Use a named Minikube profile.")

if args.backend_only or args.frontend_only:
    if args.backend_digest or args.frontend_digest:
        parser.error("Use either the two positional digests or one component option.")
    images = {"backend": args.backend_only} if args.backend_only else {"frontend": args.frontend_only}
else:
    if not (args.backend_digest and args.frontend_digest):
        parser.error("Pass both image digests, or use --frontend-only or --backend-only.")
    images = {"backend": args.backend_digest, "frontend": args.frontend_digest}
for role, reference in images.items():
    if re.fullmatch(r"sha256:[a-f0-9]{64}", reference):
        continue
    if len(images) != 1 or not re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?", reference) or len(reference) > 128:
        parser.error(f"Provide a full sha256 digest or a published version tag for the {role} image.")
    try:
        images[role] = resolve_amd64_digest(args.prefix, role, reference)
    except OSError as error:
        parser.error(f"Could not resolve {role}:{reference}: {error}")

os.umask(0o077)
PRIVATE_DIR.mkdir(parents=True, exist_ok=True)
output = Path(tempfile.mkdtemp(prefix="rollout.", dir=PRIVATE_DIR))
for role, digest in images.items():
    env = [{"name": "APP_DEMO_ENABLED", "value": "true"}]
    if role == "backend":
        env += [
            {"name": "APP_DEMO_SEED_ENABLED", "value": "false"},
            {"name": "APP_DEMO_DATEROLLOVER_ENABLED", "value": "true"},
        ]
    else:
        for key in ("username", "password"):
            env.append({
                "name": f"DEMO_LOGIN_{key.upper()}",
                "valueFrom": {"secretKeyRef": {"name": "portfolio-demo-login", "key": key}},
            })
    patch = {
        "spec": {
            "template": {
                "spec": {
                    "containers": [{
                        "name": DEPLOYMENTS[role],
                        "image": f"{args.prefix}-{role}@{digest}",
                        "env": env,
                    }],
                    "imagePullSecrets": [{"name": "portfolio-registry"}],
                },
            },
        },
    }
    (output / f"{role}.json").write_text(json.dumps(patch, indent=2) + "\n")

if args.apply or args.preflight:
    target = f"{args.ssh_host}, context {args.profile}, namespace demo"
    action = "Applying" if args.apply else "Checking"
    print(f"{action} {output} against {target}", flush=True)
    identity_file = args.identity_file.expanduser() if args.identity_file else None
    rollout(args.ssh_host, args.profile, identity_file, output, tuple(images), args.apply)
else:
    print(output)
