import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import VerseDataManagement from '../src/components/VerseDataManagement.jsx';
import IdleVerseApp from '../src/app/IdleVerseApp.jsx';
import { render as renderApp } from './renderWithRouter.jsx';

describe('Data management controls', () => {
  it('opens from application settings', () => {
    renderApp(<IdleVerseApp />);
    fireEvent.click(screen.getByRole('button',{name:'Settings'}));
    fireEvent.click(screen.getByRole('button',{name:'Manage data'}));
    expect(screen.getByRole('dialog',{name:'Data management'})).toBeInTheDocument();
  });
  it('requires confirmation and cancels without a reset', async () => {
    const reset = vi.fn().mockResolvedValue(undefined);
    const reload = vi.fn();
    render(<VerseDataManagement onClose={vi.fn()} getService={async () => ({reset})} reload={reload}/>);
    fireEvent.click(screen.getByRole('button',{name:'Reset application data…'}));
    expect(reset).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
    expect(reset).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'Reset application data…'}));
    fireEvent.click(screen.getByRole('button',{name:'Confirm reset'}));
    await waitFor(() => expect(reload).toHaveBeenCalledOnce());
    expect(reset).toHaveBeenCalledOnce();
  });
  it('exports a backup through the download handler', async () => {
    const downloadFile = vi.fn();
    render(<VerseDataManagement onClose={vi.fn()} getService={async () => ({exportBackup:async () => 'backup content'})} downloadFile={downloadFile}/>);
    fireEvent.click(screen.getByRole('button',{name:'Export backup'}));
    await waitFor(() => expect(downloadFile).toHaveBeenCalledWith('backup content'));
    expect(screen.getByRole('status')).toHaveTextContent('Backup download started');
  });
});
