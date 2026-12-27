import { Link } from "@/lib/router";
import { CalendarDays, MapPin, Lock, FileText, PlayCircle, Image as ImageIcon, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ACTIVITY_TYPES, LIBRARY_CATEGORIES, NEWS_CATEGORIES, labelFor, formatDate } from "@/lib/portal-data";

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "U";

export function MemberCard({ member }) {
  return (
    <Link to="/members/$memberId" params={{ memberId: member.id }} className="group block h-full">
      <Card className="h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            {member.photo ? (
              <img src={member.photo} alt={member.full_name} className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary font-heading text-lg font-bold text-primary-foreground">
                {initials(member.full_name)}
              </span>
            )}
            <div className="min-w-0">
              <h3 className="font-heading text-lg font-semibold leading-snug text-primary group-hover:text-primary/80">
                {member.full_name}
              </h3>
              <p className="text-sm text-muted-foreground">{member.designation || "Member"}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {member.membership_type && <Badge variant="secondary">{member.membership_type}</Badge>}
            {member.is_founder && <Badge className="bg-gold text-gold-foreground hover:bg-gold">Founder</Badge>}
          </div>
          {member.institution && <p className="mt-3 text-sm text-muted-foreground">{member.institution}</p>}
          {member.research_areas?.length > 0 && (
            <p className="mt-2 line-clamp-1 text-xs text-muted-foreground/80">
              {member.research_areas.slice(0, 3).join(" · ")}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export function ActivityCard({ activity }) {
  return (
    <Link to="/activities/$activityId" params={{ activityId: activity.id }} className="group block h-full">
      <Card className="h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
        <div className="relative h-44 overflow-hidden bg-primary">
          {activity.image ? (
            <img src={activity.image} alt={activity.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="cosmic-band star-field h-full w-full" />
          )}
          <Badge className="absolute left-3 top-3 bg-gold text-gold-foreground hover:bg-gold">
            {labelFor(ACTIVITY_TYPES, activity.type)}
          </Badge>
          {activity.status && activity.status !== "upcoming" && (
            <Badge variant="secondary" className="absolute right-3 top-3 capitalize">{activity.status}</Badge>
          )}
        </div>
        <CardContent className="p-5">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(activity.start_date)}</span>
            {activity.venue && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {activity.venue}</span>}
          </p>
          <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-primary">{activity.title}</h3>
          {activity.summary && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{activity.summary}</p>}
        </CardContent>
      </Card>
    </Link>
  );
}

const categoryIcon = (category) => {
  if (category === "video" || category === "lecture") return PlayCircle;
  if (category === "photograph") return ImageIcon;
  return FileText;
};

export function LibraryCard({ item }) {
  const Icon = categoryIcon(item.category);
  return (
    <Link to="/library/$itemId" params={{ itemId: item.id }} className="group block h-full">
      <Card className="h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
        <div className="relative h-40 overflow-hidden bg-primary/5">
          {item.thumbnail ? (
            <img src={item.thumbnail} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Icon className="h-12 w-12 text-primary/40" />
            </div>
          )}
          <Badge variant="secondary" className="absolute left-3 top-3 bg-card/95">
            {labelFor(LIBRARY_CATEGORIES, item.category)}
          </Badge>
          {item.access === "restricted" && (
            <Badge className="absolute right-3 top-3 bg-gold text-gold-foreground hover:bg-gold">
              <Lock className="mr-1 h-3 w-3" /> Restricted
            </Badge>
          )}
        </div>
        <CardContent className="p-5">
          <h3 className="font-heading text-base font-semibold leading-snug text-primary">{item.title}</h3>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> {formatDate(item.publish_date)}
            {item.author && <span>· {item.author}</span>}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

export function NewsCard({ item }) {
  return (
    <Link to="/news/$newsId" params={{ newsId: item.id }} className="group block">
      <Card className="overflow-hidden transition-all hover:border-primary/30 hover:shadow-lg">
        <div className="flex flex-col sm:flex-row">
          {item.image && (
            <div className="h-44 w-full shrink-0 overflow-hidden sm:h-auto sm:w-56">
              <img src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
          )}
          <CardContent className="flex-1 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{labelFor(NEWS_CATEGORIES, item.category)}</Badge>
              {item.is_pinned && <Badge className="bg-gold text-gold-foreground hover:bg-gold">Pinned</Badge>}
              <span className="text-xs text-muted-foreground">{formatDate(item.publish_date)}</span>
            </div>
            <h3 className="mt-2 font-heading text-lg font-semibold leading-snug text-primary group-hover:text-primary/80">{item.title}</h3>
            {item.summary && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>}
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}