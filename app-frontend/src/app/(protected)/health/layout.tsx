import HealthLayoutClient from './HealthLayoutClient';

export default function HealthLayout({ children }: { children: React.ReactNode }) {
    return <HealthLayoutClient>{children}</HealthLayoutClient>;
}
