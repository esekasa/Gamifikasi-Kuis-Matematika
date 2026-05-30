import React from 'react';

export default function InputField({
  id,
  label,
  type = 'text',
  className = '',
  placeholder,
  value,
  onChange,
  autoComplete,
  icon,
  error,
  toggleButton,
  fieldClassName = '',
  wrapClassName = '',
  iconClassName = '',
  labelClassName = '',
  errorClassName = '',
  ...props
}) {
  return (
    <div className={fieldClassName}>
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      <div className={wrapClassName}>
        {icon && <span className={iconClassName}>{icon}</span>}
        <input
          id={id}
          type={type}
          className={className}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          {...props}
        />
        {toggleButton}
      </div>
      {error && <span className={errorClassName}>{error}</span>}
    </div>
  );
}
