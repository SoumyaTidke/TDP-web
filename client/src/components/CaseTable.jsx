import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DataTable from "./ui/DataTable";
import StatusChip from "./ui/StatusChip";
import DeadlineBadge from "./DeadlineBadge";
import { deadlineInfo } from "../lib/caseUtils";

export default function CaseTable({ cases, emptyText }) {
  const { t } = useTranslation();

  const columns = [
    { key: "id", label: t("cases.colCase") },
    { key: "issue", label: t("cases.colIssue"), render: (r) => t(`wizard.disputeTypes.${r.disputeType}`) },
    { key: "platform", label: t("cases.colPlatform") },
    { key: "status", label: t("cases.colStatus"), render: (r) => <StatusChip status={r.status} /> },
    { key: "deadline", label: t("cases.colDeadline"), render: (r) => <DeadlineBadge info={deadlineInfo(r)} /> },
    {
      key: "open",
      label: "",
      render: (r) => (
        <Link to={`/cases/${r.id}`} className="font-semibold text-primary underline">
          {t("cases.open")}
          <span className="sr-only"> {r.id}</span>
        </Link>
      ),
    },
  ];

  return <DataTable columns={columns} rows={cases} emptyText={emptyText} />;
}