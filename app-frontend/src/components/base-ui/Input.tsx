'use client';

//components/base-ui/Input


import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

const Input: React.FC<InputProps> = ({ label, error, className, ...props }) => {
    return (
        <div className={`form-group ${className ?? ""}`}>
            {label && <label className="form-label">{label}</label>}
            <input className="form-input" {...props} />
            {error && <span className="form-error">{error}</span>}
        </div>
    );
};

export default Input;
