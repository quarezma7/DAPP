const STATUS_MAP: Record<string, { cls: string; label: string }> = {
  pending:          { cls: 'badge badge-pending',   label: 'En attente' },
  confirmed:        { cls: 'badge badge-confirmed', label: 'Confirmée' },
  preparing:        { cls: 'badge badge-preparing', label: 'Préparation' },
  out_for_delivery: { cls: 'badge badge-delivery',  label: 'En livraison' },
  delivered:        { cls: 'badge badge-delivered', label: 'Livrée' },
  failed:           { cls: 'badge badge-failed',    label: 'Échouée' },
  cancelled:        { cls: 'badge badge-cancelled', label: 'Annulée' },
  active:           { cls: 'badge badge-active',    label: 'Actif' },
  inactive:         { cls: 'badge badge-inactive',  label: 'Inactif' },
};

interface StatusBadgeProps {
  status: string;
  customLabel?: string;
}

export function StatusBadge({ status, customLabel }: StatusBadgeProps) {
  const meta = STATUS_MAP[status] ?? { cls: 'badge badge-cancelled', label: status };
  return <span className={meta.cls}>{customLabel ?? meta.label}</span>;
}
