"use client";

import { translate as tr } from '@/i18n/translate';
import React from "react";
import Input from "./Input";

export interface ColorInputProps {
    id: string;
    name: string;
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function ColorInput({
                                       id,
                                       name,
                                       label,
                                       value,
                                       onChange,
                                   }: ColorInputProps) {
    return (
        <div className="form-group">
            <label className="form-label" htmlFor={id}>
                {label}
            </label>
            <div style={{ display: "flex", alignItems: "stretch", gap: 8 }}>
                <input
                    id={id}
                    name={name}
                    type="color"
                    value={value}
                    onChange={onChange}
                    className="form-input"
                    style={{ width: 56, padding: 6 }}
                />
                <Input
                    id={`${id}-text`}
                    name={`${name}-text`}
                    value={value}
                    onChange={onChange}
                    placeholder="#RRGGBB"
                    pattern="^#([A-Fa-f0-9]{6})$"
                    title={tr("Hex color like #1976d2")}
                />
            </div>
        </div>
    );
}
