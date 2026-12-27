import { Download, Users, CalendarDays, Library, Megaphone, BellRing, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const STATS = [
  { key: "members", label: "Members", icon: Users },
  { key: "activities", label: "Activities", icon: CalendarDays },
  { key: "library", label: "Library resources", icon: Library },
  { key: "announcements", label: "Announcements", icon: Megaphone },
  { key: "subscribers", label: "Active subscribers", icon: BellRing },
  { key: "messages", label: "Contact messages", icon: Inbox },
];

const EXPORTS = [
  {
    key: "members",
    title: "Members register",
    hint: "Name, membership, institution, city and contact.",
    columns: [
      ["full_name", "Full name"],
      ["membership_type", "Membership type"],
      ["membership_id", "Membership ID"],
      ["designation", "Designation"],
      ["institution", "Institution"],
      ["city", "City"],
      ["state", "State"],
      ["email", "Email"],
      ["join_year", "Join year"],
      ["status", "Status"],
    ],
  },
  {
    key: "activities",
    title: "Activities report",
    hint: "Events, workshops, competitions and their status.",
    columns: [
      ["title", "Title"],
      ["type", "Type"],
      ["start_date", "Start date"],
      ["end_date", "End date"],
      ["venue", "Venue"],
      ["mode", "Mode"],
      ["status", "Status"],
    ],
  },
  {
    key: "library",
    title: "Content library report",
    hint: "Lectures, videos, documents and archives.",
    columns: [
      ["title", "Title"],
      ["category", "Category"],
      ["media_type", "Media type"],
      ["author", "Author"],
      ["access", "Access"],
      ["status", "Status"],
      ["publish_date", "Publish date"],
    ],
  },
  {
    key: "subscribers",
    title: "Subscribers report",
    hint: "Stakeholders who subscribed to UPAAC updates.",
    columns: [
      ["full_name", "Full name"],
      ["email", "Email"],
      ["phone", "Phone"],
      ["stakeholder_type", "Stakeholder type"],
      ["subscribed_email", "Email updates"],
      ["subscribed_sms", "SMS updates"],
      ["status", "Status"],
    ],
  },
];

const cell = (value) => {
  if (value === null || value === undefined) return "";
  const text = String(value).replace(/"/g, '""');
  return `"${text}"`;
};

function toCsv(rows, columns) {
  const header = columns.map(([, label]) => cell(label)).join(",");
  const body = rows.map((row) => columns.map(([key]) => cell(row[key])).join(",")).join("\n");
  return `${header}\n${body}`;
}

function downloadCsv(filename, csv) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// Portal reports: summary figures and CSV exports of the portal's records.
export default function ReportsPanel({ data }) {
  const counts = data?.counts ?? {};
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {STATS.map((s) => (
          <Card key={s.key}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="mt-1 font-heading text-3xl font-bold text-primary">{counts[s.key] ?? 0}</p>
              </div>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/5 text-primary">
                <s.icon className="h-6 w-6" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {EXPORTS.map((exp) => {
          const rows = data?.[exp.key] ?? [];
          const stamp = new Date().toISOString().slice(0, 10);
          return (
            <Card key={exp.key}>
              <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-heading text-base font-semibold text-primary">{exp.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{exp.hint}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{rows.length} record(s) included in the export</p>
                </div>
                <Button
                  variant="outline"
                  disabled={rows.length === 0 || data?.canDownload === false}
                  onClick={() => downloadCsv(`upaac-${exp.key}-${stamp}.csv`, toCsv(rows, exp.columns))}
                >
                  <Download className="mr-1.5 h-4 w-4" /> Download CSV
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}