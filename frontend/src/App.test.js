import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Appearance from './Appearance';

function DraftField() {
  const [value, setValue] = useState('');
  return <input aria-label="Username or email" value={value} onChange={event => setValue(event.target.value)} />;
}

afterEach(() => localStorage.clear());

test('keeps the form draft when changing appearance and restores saved preferences', () => {
  const app = <Appearance><DraftField /></Appearance>;
  const { container, unmount } = render(app);
  const theme = screen.getByRole('combobox', { name: 'Theme' });
  const mode = screen.getByRole('switch', { name: 'Dark mode' });
  const identifier = screen.getByLabelText('Username or email');

  expect(theme).toHaveValue('coast');
  expect(mode).not.toBeChecked();
  fireEvent.change(identifier, { target: { value: 'draft' } });
  fireEvent.click(mode);

  for (const palette of ['forest', 'plum', 'coast', 'plum']) {
    fireEvent.change(theme, { target: { value: palette } });
    expect(container.firstChild).toHaveAttribute('data-theme', palette);
    expect(container.firstChild).toHaveAttribute('data-mode', 'dark');
  }
  expect(identifier).toHaveValue('draft');
  unmount();
  const restored = render(app);
  expect(screen.getByRole('combobox', { name: 'Theme' })).toHaveValue('plum');
  const restoredMode = screen.getByRole('switch', { name: 'Dark mode' });
  expect(restoredMode).toBeChecked();
  fireEvent.click(restoredMode);
  expect(restored.container.firstChild).toHaveAttribute('data-mode', 'light');
  expect(restored.container.firstChild).toHaveAttribute('data-theme', 'plum');
});
