import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'danger' | 'success' | 'neutral' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'neutral', className = '', ...props }) => {
  const baseStyle = "font-mono font-bold py-2 px-4 uppercase tracking-wider text-xs transition-all active:translate-y-px border rounded-sm focus:outline-none flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-cyan-700 hover:bg-cyan-600 text-white border-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.3)]",
    secondary: "bg-purple-700 hover:bg-purple-600 text-white border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.3)]",
    danger: "bg-red-700 hover:bg-red-600 text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]",
    success: "bg-emerald-700 hover:bg-emerald-600 text-white border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]",
    neutral: "bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-500"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};