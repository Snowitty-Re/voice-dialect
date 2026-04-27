import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('App shell', () => {
  it('renders the hero copy and disabled analysis button before upload', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '方言口音大致区域比对' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('上传一段方言片段，获得概率化地域候选'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '开始分析' })).toBeDisabled();
  });
});
