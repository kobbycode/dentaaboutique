import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AutoExpandTextarea from './AutoExpandTextarea';

describe('AutoExpandTextarea', () => {
  it('renders textarea with label', () => {
    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value=""
        onChange={() => {}}
      />
    );

    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('shows required indicator when required prop is true', () => {
    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        required={true}
        value=""
        onChange={() => {}}
      />
    );

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('expands height as content is entered', async () => {
    let value = '';
    const handleChange = (e) => {
      value = e.target.value;
    };

    const { rerender } = render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value={value}
        onChange={handleChange}
        minHeight={44}
      />
    );

    const textarea = screen.getByRole('textbox');
    const initialHeight = textarea.style.height;

    // Type a lot of text to trigger expansion
    fireEvent.change(textarea, {
      target: {
        value: 'This is a very long text that should cause the textarea to expand in height automatically as I type more and more content to simulate real usage on mobile devices.',
      },
    });

    value = 'This is a very long text that should cause the textarea to expand in height automatically as I type more and more content to simulate real usage on mobile devices.';

    rerender(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value={value}
        onChange={handleChange}
        minHeight={44}
      />
    );

    await waitFor(() => {
      const newHeight = textarea.style.height;
      expect(newHeight).not.toBe(initialHeight);
      // Height should be greater than initial (44px)
      expect(parseInt(newHeight)).toBeGreaterThan(44);
    });
  });

  it('maintains minimum height', () => {
    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value=""
        onChange={() => {}}
        minHeight={44}
      />
    );

    const textarea = screen.getByRole('textbox');
    const computedHeight = parseInt(textarea.style.height || textarea.offsetHeight);

    // Should be at least minHeight
    expect(computedHeight).toBeGreaterThanOrEqual(44);
  });

  it('respects maxHeight constraint', async () => {
    let value = '';
    const handleChange = (e) => {
      value = e.target.value;
    };

    const maxHeight = 150;

    const { rerender } = render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value={value}
        onChange={handleChange}
        minHeight={44}
        maxHeight={maxHeight}
      />
    );

    const textarea = screen.getByRole('textbox');

    // Type very long text
    const longText = 'x'.repeat(500);
    fireEvent.change(textarea, { target: { value: longText } });
    value = longText;

    rerender(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value={value}
        onChange={handleChange}
        minHeight={44}
        maxHeight={maxHeight}
      />
    );

    await waitFor(() => {
      const finalHeight = parseInt(textarea.style.height);
      expect(finalHeight).toBeLessThanOrEqual(maxHeight);
    });
  });

  it('applies custom className', () => {
    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value=""
        onChange={() => {}}
        className="custom-class"
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveClass('custom-class');
  });

  it('handles placeholder text', () => {
    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        placeholder="Enter description here"
        value=""
        onChange={() => {}}
      />
    );

    expect(screen.getByPlaceholderText('Enter description here')).toBeInTheDocument();
  });

  it('disables textarea when disabled prop is true', () => {
    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value=""
        onChange={() => {}}
        disabled={true}
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeDisabled();
  });

  it('calls onChange when text is entered', () => {
    const handleChange = jest.fn();

    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value=""
        onChange={handleChange}
      />
    );

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'test' } });

    expect(handleChange).toHaveBeenCalled();
  });

  it('calls onBlur when textarea loses focus', () => {
    const handleBlur = jest.fn();

    render(
      <AutoExpandTextarea
        label="Description"
        id="desc"
        value=""
        onChange={() => {}}
        onBlur={handleBlur}
      />
    );

    const textarea = screen.getByRole('textbox');
    fireEvent.blur(textarea);

    expect(handleBlur).toHaveBeenCalled();
  });
});
