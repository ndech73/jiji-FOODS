import { useEffect, useState } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Notice } from '../../../components/shared/Notice';
import { apiRequest } from '../../../services/api';

type Status = 'PENDING' | 'APPROVED' | 'REJECTED';

interface ProfileAnswer {
  shop_name: string;
  approval_status: Status | null;
  review_note: string | null;
}

// Tells the seller whether customers can see their kitchen yet
export function VendorApprovalBanner() {
  const { user } = useAuth();
  const [status, setStatus] = useState<Status | null>(null);
  const [note, setNote] = useState<string | null>(null);
  // Asking again when the store name is saved, so a seller who was turned down sees "waiting"
  const shopName = user?.shop_name;

  useEffect(() => {
    let active = true;
    const load = () =>
      apiRequest<ProfileAnswer>('/api/vendor/profile')
        .then((result) => {
          if (!active) return;
          setStatus(result.approval_status);
          setNote(result.review_note);
        })
        .catch(() => {
          // No banner if it cannot load. The rest of the page still works
        });
    void load();
    // Check again now and then, so the seller sees our decision without reloading
    const timer = window.setInterval(() => void load(), 20_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [shopName]);

  if (status === 'PENDING') {
    return (
      <Notice>
        Your store is waiting for approval. You can add meals now. Customers will see
        your kitchen once our team approves it.
      </Notice>
    );
  }

  if (status === 'REJECTED') {
    // The reason is typed by our team, so make sure it ends the sentence neatly
    const reason = note?.trim().replace(/[.!?\s]+$/, '');
    return (
      <Notice tone="error">
        Your store was not approved{reason ? `: ${reason}` : ''}. Fix this, then save
        your store name again on the Store page to ask for another look.
      </Notice>
    );
  }

  return null;
}