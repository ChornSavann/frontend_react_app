import React from 'react';
import PurchaseFormModal from './PurchaseFormModal';

export default function CreatePurchaseModal({
  isOpen,
  preselectedProduct = null,
  onClose,
  onSuccess,
  existingSuppliers,
}) {
  return (
    <PurchaseFormModal
      mode="create"
      isOpen={isOpen}
      preselectedProduct={preselectedProduct}
      onClose={onClose}
      onSuccess={onSuccess}
      existingSuppliers={existingSuppliers}
    />
  );
}