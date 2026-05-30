import React from 'react';

export default function Button({
  id,
  type = 'button',
  className = '',
  disabled = false,
  loading = false,
  loadingText = '',
  spinnerClassName = '',
  arrow = '',
  arrowClassName = '',
  children,
  ...props
}) {
  return (
    <button
      id={id}
      type={type}
      className={className}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          {spinnerClassName && <span className={spinnerClassName} />}
          {loadingText || children}
        </>
      ) : (
        <>
          {children}
          {arrow && <span className={arrowClassName}> {arrow}</span>}
        </>
      )}
    </button>
  );
}
