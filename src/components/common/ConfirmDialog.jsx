import Modal from './Modal';
import Button from './Button';
import ErrorMessage from './ErrorMessage';

export default function ConfirmDialog({ isOpen, title, message, confirmLabel = 'Confirm', onConfirm, onCancel, loading, error }) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel}>
      <div className="space-y-4">
        <p className="text-sm text-gray-600">{message}</p>
        {error && <ErrorMessage message={error} />}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} disabled={loading}>{loading ? 'Deleting...' : confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  );
}
