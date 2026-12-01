import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, GraduationCap, Instagram, Linkedin, Lock, Mail, MapPin, Youtube } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { certifications, education, experience, media, missions, profile, showcaseItems, siteCopy, skills } from "@/data/profile";
import { Container, SectionHeading, VideoPlayer } from "./blocks";
import { ProjectShowcase } from "./ProjectShowcase";
import { Reveal } from "./Reveal";

/* Section order mirrors the live site (iamharirajan.github.io):
   01 Intro · 02 Projects · 03 Experience · 04 Systems · 05 Education · 06 Achievements · 07 YouTube · 08 Contact */

const introFacts = [
  { label: "Designed", value: "Rhumi twin rocket, launched by Space Zone Aerospace" },
  { label: "Developed", value: "Vertical and horizontal test beds for engine testing" },
  { label: "Tools", value: "SolidWorks, CATIA V5, Fusion 360, 3D printing" },
];

const channels = [
  { icon: Mail, eyebrow: "Primary comm link", title: "Email", value: profile.email, href: `mailto:${profile.email}`, cta: "Send message" },
  { icon: MapPin, eyebrow: "Location", title: "Base of operations", value: profile.location },
  { icon: Linkedin, eyebrow: "Professional", title: "LinkedIn", value: "harirajan-m-7170b6265", href: profile.linkedin, cta: "Connect" },
  { icon: Youtube, eyebrow: "Broadcast channel", title: "YouTube", value: "@nebulaspacetime", href: profile.youtube, cta: "Subscribe" },
  { icon: Instagram, eyebrow: "Instagram", title: "Instagram", value: "@nebulaspacetime", href: profile.instagram, cta: "Follow" },
];

function PortraitFrame({ src, poster, title, aspect }: { src: string; poster: string; title: string; aspect: string }) {
  return (
    <VideoPlayer
      src={src}
      poster={poster}
      title={title}
      aspect={cn(aspect, "max-h-[78vh]")}
      fit="contain"
      framed
      showCaption={false}
      className="mx-auto w-full max-w-[340px]"
    />
  );
}

export function HomeSections() {
  const copy = siteCopy.sections;
  return (
    <>
      {/* 01 — Intro */}
      <section id="intro" className="relative scroll-mt-20 overflow-hidden border-t border-line bg-ambient py-24 md:py-28">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" />
        <Container className="relative">
          <SectionHeading index={copy.intro.index} eyebrow={copy.intro.eyebrow} title={copy.intro.title} />
          <Reveal>
            <div className="mt-12 grid items-center gap-12 md:grid-cols-[minmax(240px,340px)_1fr]">
              <PortraitFrame src={media.interviewVideo} poster={media.interviewPoster} title="Mission briefing — intro" aspect="aspect-[478/850]" />
              <div>
                <p className="eyebrow text-signal">// Junior Design Engineer · {profile.company}</p>
                <h3 className="display-md mt-4 max-w-2xl">{copy.intro.headline}</h3>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/85">
                  {copy.intro.body}
                </p>
                <dl className="mt-8 max-w-2xl divide-y divide-line border-y border-line">
                  {introFacts.map((f) => (
                    <div key={f.label} className="grid gap-1 py-4 sm:grid-cols-[140px_1fr]">
                      <dt className="eyebrow text-muted-foreground">{f.label}</dt>
                      <dd className="text-foreground/90">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 02 — Projects */}
      <section id="missions" className="relative scroll-mt-20 overflow-hidden border-t border-line py-24 md:py-28">
        <img src={media.nebula} alt="" loading="lazy" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-scrim-side" />
        <Container className="relative">
          <SectionHeading
            index={copy.projects.index}
            eyebrow={copy.projects.eyebrow}
            title={copy.projects.title}
            action={
              <Link to="/missions" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] hover:text-signal">
                {copy.projects.viewAll} <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
          <div className="mt-8 flex max-w-3xl gap-4 border-l-2 border-signal bg-background/85 p-5 md:bg-background/70 md:backdrop-blur-sm">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-signal" />
            <p className="text-sm text-foreground/85">
              <span className="eyebrow mr-2 text-foreground">{copy.projects.confidentialityTitle}</span>
              {copy.projects.confidentialityBody}
            </p>
          </div>

          <Reveal>
            <div className="mt-14 grid items-center gap-12 md:grid-cols-[1fr_minmax(240px,340px)]">
              <div className="md:order-1">
                <p className="eyebrow text-signal">{copy.projects.featuredEyebrow}</p>
                <h3 className="display-md mt-4">{copy.projects.featuredHeadline}</h3>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/85">{missions[0]!.details[0]}</p>
                <Button asChild variant="frame" size="xl" className="mt-8">
                  <Link to="/missions">{copy.projects.featuredCta}</Link>
                </Button>
              </div>
              <div className="md:order-2">
                <PortraitFrame src={media.liftoffVideo} poster={media.liftoffPoster} title="Rhumi twin liftoff" aspect="aspect-[9/16]" />
              </div>
            </div>
          </Reveal>

          <Reveal>
            <ProjectShowcase
              items={showcaseItems}
              eyebrow={copy.projects.showcaseEyebrow}
              title={copy.projects.showcaseTitle}
              hint={copy.projects.showcaseHint}
            />
          </Reveal>
        </Container>
      </section>

      {/* 03 — Experience */}
      <section className="border-t border-line bg-surface py-24 md:py-28">
        <Container>
          <SectionHeading index={copy.experience.index} eyebrow={copy.experience.eyebrow} title={copy.experience.title} />
          <Reveal>
            <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_2fr]">
              <div className="self-start border border-line bg-background p-6 glow-agency">
                <p className="font-display text-3xl font-bold uppercase">{profile.company}</p>
                <p className="mt-2 text-foreground/85">{copy.experience.base}</p>
                <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-signal">{copy.experience.dates}</p>
              </div>
              <ol className="relative border-l border-line">
                {experience.map((e) => (
                  <li key={e} className="relative pb-7 pl-8 last:pb-0">
                    <span className="absolute -left-[5px] top-2 h-2.5 w-2.5 bg-signal" />
                    <p className="text-lg leading-relaxed text-foreground/90">{e}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 04 — Systems & capabilities */}
      <section className="border-t border-line bg-ambient py-24 md:py-28">
        <Container>
          <SectionHeading index={copy.skills.index} eyebrow={copy.skills.eyebrow} title={copy.skills.title} />
          <Reveal>
            <div className="mt-10 grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">
              {skills.map((s) => (
                <div key={s.group} className="bg-background p-6">
                  <p className="eyebrow text-signal">// {s.group}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {s.items.map((it) => (
                      <li key={it} className="border border-line bg-surface/60 px-3 py-1.5 font-display text-base font-semibold uppercase">
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 05 Education · 06 Achievements */}
      <section className="border-t border-line bg-surface py-24 md:py-28">
        <Container className="grid gap-16 lg:grid-cols-2">
          <Reveal>
            <SectionHeading index={copy.education.index} eyebrow={copy.education.eyebrow} title={copy.education.title} />
            <ul className="mt-8 divide-y divide-line">
              {education.map((e) => (
                <li key={e.title} className="flex gap-5 py-6">
                  <GraduationCap className="mt-1 h-6 w-6 shrink-0 text-signal" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-2xl font-bold uppercase">{e.title}</p>
                    <p className="text-muted-foreground">{e.place}</p>
                  </div>
                  <div className="shrink-0 text-right font-mono text-xs">
                    <p>{e.years}</p>
                    <p className="mt-1 text-signal">{e.score}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <SectionHeading index={copy.achievements.index} eyebrow={copy.achievements.eyebrow} title={copy.achievements.title} />
            <ul className="mt-8 divide-y divide-line">
              {certifications.map((c) => (
                <li key={c.title} className="flex gap-5 py-6">
                  <Award className="mt-1 h-6 w-6 shrink-0 text-signal" />
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-bold uppercase">{c.title}</p>
                    <p className="text-muted-foreground">{c.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      {/* 07 — YouTube */}
      <section id="channel" className="relative overflow-hidden border-t border-line">
        <img src={media.earthLimb} alt="" loading="lazy" width={1920} height={1080} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-scrim-side" />
        <Container className="relative py-28 md:py-36">
          <Reveal>
            <p className="eyebrow text-foreground/80"><span className="mr-3 text-signal">{copy.channel.index}</span>{copy.channel.eyebrow}</p>
            <p className="eyebrow mt-6 text-signal">{copy.channel.subEyebrow}</p>
            <h2 className="display-lg mt-3 max-w-3xl">{copy.channel.title}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-foreground/85">
              {copy.channel.body}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="signal" size="xl" className="glow-signal">
                <a href={profile.youtube} target="_blank" rel="noreferrer">
                  <Youtube /> Visit @nebulaspacetime
                </a>
              </Button>
              <Button asChild variant="frame" size="xl">
                <a href={profile.instagram} target="_blank" rel="noreferrer">
                  <Instagram /> @nebulaspacetime
                </a>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* 08 — Contact */}
      <section id="contact" className="relative scroll-mt-20 overflow-hidden border-t border-line py-24 md:py-28">
        <img src={media.earthNight} alt="" loading="lazy" width={1920} height={1088} className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-scrim" />
        <Container className="relative">
          <SectionHeading index={copy.contact.index} eyebrow={copy.contact.eyebrow} title={copy.contact.title} />
          <Reveal>
            <div className="mt-10 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-6">
              {channels.map((c, i) => (
                <div key={c.title} className={cn("flex flex-col bg-background/90 p-6 md:bg-background/85 md:backdrop-blur-sm", i < 2 ? "lg:col-span-3" : "lg:col-span-2", i === 4 && "sm:col-span-2 lg:col-span-2")}>
                  <c.icon className="h-5 w-5 text-signal" />
                  <p className="eyebrow mt-4 text-muted-foreground">// {c.eyebrow}</p>
                  <p className="mt-2 font-display text-2xl font-bold uppercase">{c.title}</p>
                  <p className="mt-1 break-words text-sm text-foreground/85">{c.value}</p>
                  {c.href && (
                    <a
                      href={c.href}
                      target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noreferrer"
                      className="mt-auto inline-flex items-center gap-2 pt-5 font-mono text-xs uppercase tracking-[0.18em] text-signal hover:underline"
                    >
                      {c.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
