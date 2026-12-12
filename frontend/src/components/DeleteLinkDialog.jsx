import { useEffect, useId, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { urlsApi } from '../api/urls';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DeleteLinkDialog({ link, onDismiss }) {
  const { updateLinks } = useAuth();
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const handleConfirm = async () => {
    setError('');
    setDeleting(true);
    try {
      await urlsApi.deleteUrl(link.short_code);
      updateLinks((previous) => previous.filter((item) => item.short_code !== link.short_code));
      onDismiss();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete the link. Please try again.'));
      setDeleting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!deleting) onDismiss();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[#D6D6D6]/60 bg-white p-6 text-[#101010] shadow-xl backdrop:bg-[#1D1D21]/60"
    >
      <div className="mb-3 inline-flex rounded-xl bg-red-50 p-2.5 text-red-700">
        <Trash2 className="size-5" aria-hidden="true" />
      </div>
      <h2 id={titleId} className="text-lg font-bold">Delete this link?</h2>
      <p id={descriptionId} className="mt-2 text-sm text-[#383838]">
        Your short link will stop working. This can’t be undone.
      </p>
      <p className="mt-3 break-all rounded-lg bg-[#F4F7FE] px-3 py-2 text-sm font-medium text-[#1463FF]">
        {link.short_url}
      </p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onDismiss}
          disabled={deleting}
          autoFocus
          className="rounded-xl border border-[#D6D6D6] px-4 py-2 text-sm font-semibold hover:bg-[#F4F7FE] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={deleting}
          className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {deleting ? 'Deleting…' : 'Delete link'}
        </button>
      </div>
    </dialog>
  );
}
