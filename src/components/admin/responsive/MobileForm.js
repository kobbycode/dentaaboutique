import React, { useState } from 'react';
import { useResponsiveState } from '../../hooks/useResponsiveState';
import TouchButton from './TouchButton';

/**
 * MobileForm - Stacks form fields vertically on all breakpoints
 * Features:
 * - Proper label associations for accessibility
 * - Minimum 44px input height
 * - Inline error display
 * - Required field indicators
 */
const MobileForm = ({
  onSubmit,
  children,
  className = '',
  submitText = 'Save',
  cancelText = 'Cancel',
  onCancel,
  loading = false
}) => {
  const resolution = useResponsiveState();
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic validation placeholder
    const newErrors = {};
    React.Children.forEach(children, child => {
      if (child.props.required && !child.value) {
        newErrors[child.props.name] = 'This field is required';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit && onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className={`w-full ${className}`}>
      <div className="space-y-4">
        {React.Children.map(children, child => {
          const { name, label, required, error: propError, ...props } = child.props;
          const hasError = propError || errors[name];

          return React.cloneElement(child, {
            className: `w-full min-h-[44px] p-3 border rounded-lg ${
              hasError
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:ring-gold-900'
            }`,
            'aria-invalid': hasError ? 'true' : 'false',
            'aria-describedby': hasError ? `${name}-error` : undefined,
          });
        })}
      </div>

      {/* Inline error summary */}
      {Object.keys(errors).length > 0 && (
        <div
          className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg"
          role="alert"
        >
          <p className="text-sm text-red-800">
            Please fix the errors above before submitting.
          </p>
        </div>
      )}

      {/* Form Actions */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <TouchButton
          type="submit"
          size={resolution === 'sm' ? 'lg' : 'md'}
          className="flex-1"
          disabled={loading}
        >
          {loading ? 'Saving...' : submitText}
        </TouchButton>
        {onCancel && (
          <TouchButton
            type="button"
            variant="secondary"
            size={resolution === 'sm' ? 'lg' : 'md'}
            className="flex-1"
            onClick={onCancel}
          >
            {cancelText}
          </TouchButton>
        )}
      </div>
    </form>
  );
};

// Form Field Wrapper Component
export const FormField = ({
  name,
  label,
  type = 'text',
  required = false,
  error,
  children
}) => {
  return (
    <div className="flex flex-col">
      <label
        htmlFor={name}
        className="mb-1 text-sm font-medium text-gray-700"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children || (
        <input
          id={name}
          name={name}
          type={type}
          required={required}
          className="w-full min-h-[44px] p-3 border rounded-lg focus:outline-none focus:ring-2"
          aria-required={required}
        />
      )}
      {error && (
        <span id={`${name}-error`} className="mt-1 text-sm text-red-600" role="alert">
          {error}
        </span>
      )}
    </div>
  );
};

export default MobileForm;