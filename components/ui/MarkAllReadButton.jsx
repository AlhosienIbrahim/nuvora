import { CheckCheck } from "lucide-react";
export default function MarkAllReadButton({ onClick, disabled }) {
  return (
    <button className="header-action" onClick={onClick} disabled={disabled}>
      <CheckCheck size={18} />
      Mark all as read
    </button>
  );
}
