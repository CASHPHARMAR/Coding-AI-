import { render } from '@testing-library/react';
import Index from '../pages/index.jsx';

test('renders IDE header', () => {
  const { getByText } = render(<Index />);
  expect(getByText('CodeVerse AI — Master')).toBeInTheDocument();
});
