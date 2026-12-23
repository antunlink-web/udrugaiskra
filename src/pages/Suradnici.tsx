import { ArrowRight, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { collaborators, type Collaborator } from "@/data/collaborators";

function Portrait({ person }: { person: Collaborator }) {
  if (person.image) {
    return <img src={person.image} alt={person.imageAlt || person.name} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: person.imagePosition ?? "center top" }} />;
  }

  return <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-soft via-accent/50 to-soft" aria-label={`Fotografija nije dostupna: ${person.name}`} role="img">
    <span className="flex h-20 w-20 items-center justify-center rounded-full border border-primary/15 bg-card/75 text-primary/60 shadow-sm">
      <UserRound aria-hidden="true" size={38} strokeWidth={1.4} />
    </span>
  </div>;
}

function ProfileDetails({ person }: { person: Collaborator }) {
  return <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-8">
    <DialogHeader className="pr-8 text-left">
      <DialogTitle className="font-heading text-2xl font-extrabold leading-tight text-ink">{person.name}</DialogTitle>
      <DialogDescription className="font-semibold text-primary">{person.role}</DialogDescription>
    </DialogHeader>

    {person.about && person.about.length > 0 && <section>
      <h3 className="font-heading text-lg font-extrabold text-ink">{person.aboutHeading || "O osobi"}</h3>
      <div className="mt-3 space-y-4 leading-relaxed text-foreground/80">
        {person.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </section>}

    {person.workshops && person.workshops.length > 0 && <section>
      <h3 className="font-heading text-lg font-extrabold text-ink">Radionice i aktivnosti</h3>
      <ul className="mt-3 space-y-3">
        {person.workshops.map((workshop) => <li key={workshop.title} className="rounded-2xl bg-soft p-4">
          <h4 className="font-heading font-bold text-ink">{workshop.title}</h4>
          {workshop.description && <p className="mt-1 text-sm leading-relaxed text-foreground/75">{workshop.description}</p>}
        </li>)}
      </ul>
    </section>}

    {person.plans && person.plans.length > 0 && <section>
      <h3 className="font-heading text-lg font-extrabold text-ink">Planirani angažman</h3>
      {person.plansIntro && <p className="mt-2 text-foreground/80">{person.plansIntro}</p>}
      <ol className="mt-3 space-y-3">
        {person.plans.map((plan, index) => <li key={plan.title} className="rounded-2xl bg-soft p-4">
          <span className="text-xs font-bold text-primary">{index + 1}.</span>
          <h4 className="mt-1 font-heading font-bold text-ink">{plan.title}</h4>
          <p className="mt-1 text-sm leading-relaxed text-foreground/75">{plan.description}</p>
        </li>)}
      </ol>
      {person.closing && <p className="mt-4 leading-relaxed text-foreground/80">{person.closing}</p>}
    </section>}
  </DialogContent>;
}

export default function Suradnici() {
  return <PageLayout>
    <section className="bg-soft py-9 sm:py-12">
      <div className="container mx-auto max-w-6xl px-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">O nama</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold text-ink sm:text-4xl">Suradnici</h1>
        <p className="mt-3 max-w-2xl text-foreground/75">Udruga surađuje s vanjskim suradnicima i volonterima koji doprinose svojim stručnim znanjem, vremenom i kreativnošću.</p>
      </div>
    </section>

    <div className="container mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {collaborators.map((person) => {
          const hasDetails = Boolean(person.about?.length || person.workshops?.length || person.plans?.length);
          return <article key={person.slug} id={person.slug} className="flex min-w-0 scroll-mt-28 flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm">
            <div className="aspect-[4/3] w-full overflow-hidden bg-soft"><Portrait person={person} /></div>
            <div className="flex min-w-0 flex-1 flex-col p-5">
              <h2 className="break-words font-heading text-xl font-extrabold leading-tight text-ink">{person.name}</h2>
              <p className="mt-1 break-words text-sm font-semibold leading-snug text-primary">{person.role}</p>
              {person.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/75">{person.excerpt}</p>}
              {hasDetails && <Dialog>
                <DialogTrigger asChild>
                  <button type="button" className="mt-auto inline-flex min-h-11 items-center gap-1 self-start pt-4 text-sm font-bold text-primary transition-colors hover:text-primary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                    Saznaj više <ArrowRight aria-hidden="true" size={16} />
                  </button>
                </DialogTrigger>
                <ProfileDetails person={person} />
              </Dialog>}
            </div>
          </article>;
        })}
      </div>

      <div className="mt-10 rounded-3xl bg-soft p-6 sm:p-8">
        <h2 className="font-heading text-xl font-extrabold text-ink">Želite se uključiti?</h2>
        <p className="mt-2 text-foreground/75">Saznajte kako volontirati u udruzi.</p>
        <Link to="/volontiraj" className="mt-4 inline-block font-bold text-primary hover:underline">Volontiraj →</Link>
      </div>
    </div>
  </PageLayout>;
}
