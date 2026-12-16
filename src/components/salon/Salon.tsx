"use client";

// Демо платформи салону «Лінія»: онлайн-запис для клієнтів і кабінет адміністратора з розкладом майстрів.
// Бекенду немає: записи зберігаються в localStorage, новий запис з сайту одразу видно в кабінеті.
import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

type Booking = { id: string; day: number; master: number; service: number; slot: number; client: string; phone: string; done?: boolean; online?: boolean };

// Робочий день 9:00–20:00, крок 30 хв → 22 слоти
const SLOTS = 22;
const time = (slot: number) => `${9 + Math.floor(slot / 2)}:${slot % 2 ? "30" : "00"}`;
// [ціна $, тривалість у слотах]
const SERVICES: [number, number][] = [[25, 2], [15, 1], [60, 4], [20, 3], [28, 3], [12, 1]];
// Які послуги робить кожен майстер
const SKILLS = [[0, 1, 2], [0, 2], [3, 4], [3, 5]];
const COLORS = ["bg-[#f3dde4] border-[#e2b3c2]", "bg-[#e3e6f6] border-[#bcc3ea]", "bg-[#e1efe6] border-[#b4d7c0]", "bg-[#f6ead9] border-[#e6cba3]"];

const T = {
  uk: {
    brand: "Лінія",
    tagline: "Салон краси · Київ",
    modes: ["Сайт салону", "Кабінет адміністратора"],
    demoBar: "Демо-платформа",
    nav: ["Послуги", "Майстри", "Контакти"],
    cta: "Записатись",
    prices: "Послуги й ціни",
    groups: [["Волосся", [0, 1, 2]], ["Нігті", [3, 4]], ["Брови", [5]]] as [string, number[]][],
    team: "Майстри",
    bookTo: "Записатись до",
    gen: ["Анни", "Марії", "Ольги", "Ірини"],
    bookHead: "Онлайн-запис",
    nextFree: "Найближче вільне вікно",
    contacts: "Як нас знайти",
    info: [["Адреса", "Тут може бути ваша адреса"], ["Графік", "Щодня 9:00–20:00"], ["Телефон", "Тут може бути ваш телефон"], ["Telegram", "Тут може бути ваш бот"]],
    infoNote: "Записатись, перенести чи скасувати візит можна на сайті або в Telegram-боті цілодобово.",
    heroTitle: "Запис без дзвінків",
    heroText: "Оберіть послугу, майстра й вільний час. Нагадаємо в Telegram за добу й за дві години до візиту.",
    steps: ["Послуга", "Майстер", "Дата й час", "Контакти"],
    services: ["Жіноча стрижка", "Чоловіча стрижка", "Фарбування", "Манікюр з покриттям", "Педикюр", "Корекція брів"],
    masters: [["Анна", "перукарка"], ["Марія", "колористка"], ["Ольга", "майстриня манікюру"], ["Ірина", "манікюр і брови"]],
    min: "хв",
    any: "Будь-який майстер",
    anyNote: "Найближчий вільний час",
    days: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"],
    today: "сьогодні",
    noSlots: "На цей день вільних вікон немає. Оберіть інший день.",
    name: "Імʼя",
    phone: "Телефон",
    next: "Далі",
    back: "Назад",
    book: "Записатись",
    booked: "Ви записані",
    bookedNote: "Підтвердження й нагадування прийдуть у Telegram. Перенести чи скасувати запис можна там само.",
    seeAdmin: "Подивитись запис у кабінеті",
    again: "Новий запис",
    summary: "Ваш запис",
    stats: ["Записів", "Завантаження", "Виручка дня", "З сайту"],
    schedule: "Розклад",
    newBooking: "+ Запис",
    client: "Клієнт",
    service: "Послуга",
    master: "Майстер",
    when: "Час",
    price: "Вартість",
    came: "Клієнт прийшов",
    cancel: "Скасувати запис",
    close: "Закрити",
    doneLabel: "Прийшов",
    onlineLabel: "з сайту",
    demo: "Демо-проєкт. Дані вигадані, записи зберігаються лише у вашому браузері.",
    reset: "Скинути демо",
    site: "Сайт розробника",
    clients: ["Олена К.", "Марта Л.", "Ігор Т.", "Софія Р.", "Дарина П.", "Віктор Н.", "Ліна О.", "Юлія Б.", "Катерина З.", "Назар Д."],
  },
  en: {
    brand: "Liniya",
    tagline: "Beauty salon · Kyiv",
    modes: ["Salon website", "Admin dashboard"],
    demoBar: "Demo platform",
    nav: ["Services", "Stylists", "Contacts"],
    cta: "Book now",
    prices: "Services and prices",
    groups: [["Hair", [0, 1, 2]], ["Nails", [3, 4]], ["Brows", [5]]] as [string, number[]][],
    team: "Stylists",
    bookTo: "Book with",
    gen: ["Anna", "Mariia", "Olha", "Iryna"],
    bookHead: "Online booking",
    nextFree: "Next free slot",
    contacts: "How to find us",
    info: [["Address", "Your address could be here"], ["Hours", "Daily 9:00–20:00"], ["Phone", "Your phone could be here"], ["Telegram", "Your bot could be here"]],
    infoNote: "Book, reschedule or cancel on the website or in the Telegram bot, any time.",
    heroTitle: "Book without calling",
    heroText: "Pick a service, a stylist and a free time. We'll remind you in Telegram a day and two hours before.",
    steps: ["Service", "Stylist", "Date and time", "Contacts"],
    services: ["Women's haircut", "Men's haircut", "Hair colouring", "Gel manicure", "Pedicure", "Brow shaping"],
    masters: [["Anna", "hairdresser"], ["Mariia", "colourist"], ["Olha", "nail artist"], ["Iryna", "nails and brows"]],
    min: "min",
    any: "Any stylist",
    anyNote: "Earliest free time",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    today: "today",
    noSlots: "No free slots this day. Try another day.",
    name: "Name",
    phone: "Phone",
    next: "Next",
    back: "Back",
    book: "Book",
    booked: "You're booked",
    bookedNote: "Confirmation and reminders will come in Telegram. You can reschedule or cancel there too.",
    seeAdmin: "See the booking in the dashboard",
    again: "New booking",
    summary: "Your booking",
    stats: ["Bookings", "Utilisation", "Day revenue", "From website"],
    schedule: "Schedule",
    newBooking: "+ Booking",
    client: "Client",
    service: "Service",
    master: "Stylist",
    when: "Time",
    price: "Price",
    came: "Client arrived",
    cancel: "Cancel booking",
    close: "Close",
    doneLabel: "Arrived",
    onlineLabel: "online",
    demo: "Demo project. Data is made up; bookings stay in your browser only.",
    reset: "Reset demo",
    site: "Developer's site",
    clients: ["Olena K.", "Marta L.", "Ihor T.", "Sofiia R.", "Daryna P.", "Viktor N.", "Lina O.", "Yuliia B.", "Kateryna Z.", "Nazar D."],
  },
};

// Детерміновані записи на тиждень: однакові на сервері й у браузері
function seed(clients: string[]): Booking[] {
  const out: Booking[] = [];
  for (let day = 0; day < 7; day++)
    for (let master = 0; master < 4; master++) {
      let slot = (day * 3 + master * 5) % 4;
      for (let k = 0; slot < SLOTS; k++) {
        const skills = SKILLS[master];
        const service = skills[(day + master + k) % skills.length];
        const len = SERVICES[service][1];
        if (slot + len > SLOTS) break;
        const n = day * 7 + master * 3 + k;
        out.push({ id: `s${day}-${master}-${k}`, day, master, service, slot, client: clients[n % clients.length], phone: `+380 00 000 00 0${(n % 9) + 1}`, done: day === 0 && slot < 4 });
        slot += len + ((day + master + k) % 3) + (day > 4 ? 0 : 1);
      }
    }
  return out;
}

const busy = (list: Booking[], day: number, master: number, from: number, len: number) =>
  list.some((b) => b.day === day && b.master === master && b.slot < from + len && from < b.slot + SERVICES[b.service][1]);

export function Salon({ locale }: { locale: string }) {
  const lang = locale === "en" ? "en" : "uk";
  const t = T[lang];
  const key = `salon:liniya:${lang}:v2`;

  const [list, setList] = useState<Booking[]>(() => seed(t.clients));
  const [mode, setMode] = useState(0);
  const [step, setStep] = useState(0);
  const [service, setService] = useState(0);
  const [master, setMaster] = useState(-1);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<[number, number] | null>(null);
  const [made, setMade] = useState<Booking | null>(null);
  const [adminDay, setAdminDay] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved) || !saved.every((b) => SERVICES[b?.service] && SKILLS[b.master] && b.day >= 0 && b.day < 7)) throw 0;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- одноразове читання localStorage після монтування
      setList(saved);
    } catch {
      localStorage.removeItem(key);
    }
  }, [key]);

  const save = (next: Booking[]) => {
    setList(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  // Вільні вікна на день: [слот, майстер]; для «будь-якого» — перший вільний майстер
  const len = SERVICES[service][1];
  const pool = master >= 0 ? [master] : SKILLS.flatMap((s, m) => (s.includes(service) ? [m] : []));
  const free: [number, number][] = [];
  for (let s = day === 0 ? 6 : 0; s + len <= SLOTS; s++) {
    const m = pool.find((m) => !busy(list, day, m, s, len));
    if (m !== undefined) free.push([s, m]);
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!slot) return;
    const f = new FormData(e.currentTarget);
    const b: Booking = { id: `o${Date.now()}`, day, master: slot[1], service, slot: slot[0], client: String(f.get("name")), phone: String(f.get("phone")), online: true };
    save([...list, b]);
    setMade(b);
    setStep(4);
  };
  const restart = () => {
    setStep(0);
    setMaster(-1);
    setSlot(null);
    setMade(null);
  };

  const dayList = list.filter((b) => b.day === adminDay);
  const used = dayList.reduce((s, b) => s + SERVICES[b.service][1], 0);
  const open = list.find((b) => b.id === openId);

  const pill = "h-11 rounded-full border px-4 text-sm transition-colors border-[#1f1a17]/12 hover:border-[#1f1a17]/40 aria-pressed:border-[#9e3b5c] aria-pressed:bg-[#9e3b5c] aria-pressed:text-white";
  const card = "flex w-full items-center justify-between gap-4 rounded-2xl border bg-white p-4 text-left transition-colors border-[#1f1a17]/10 hover:border-[#1f1a17]/30 aria-pressed:border-[#9e3b5c] aria-pressed:ring-1 aria-pressed:ring-[#9e3b5c]";
  const primary = "inline-flex h-12 items-center justify-center rounded-full bg-[#9e3b5c] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#87304d] disabled:opacity-40";
  const ghost = "inline-flex h-12 items-center justify-center rounded-full border border-[#1f1a17]/15 px-6 text-sm transition-colors hover:border-[#1f1a17]/40";
  const field = "h-12 w-full rounded-xl border border-[#1f1a17]/12 bg-white px-4 text-sm outline-none focus:border-[#9e3b5c]";
  const muted = "text-[#6b625c]";
  const avatar = (m: number, size = "size-10") => <span className={`grid ${size} shrink-0 place-items-center rounded-full border text-sm font-semibold ${COLORS[m]}`}>{t.masters[m][0][0]}</span>;
  const dayChips = (value: number, set: (d: number) => void) => (
    <div className="flex gap-2 flex-wrap pb-1">
      {t.days.map((d, i) => (
        <button key={d} type="button" aria-pressed={value === i} onClick={() => set(i)} className={`${pill} shrink-0`}>
          {d}{i === 0 && <span className="ml-1 opacity-70">· {t.today}</span>}
        </button>
      ))}
    </div>
  );
  const summary = (b: Booking) => (
    <dl className="grid gap-2 text-sm">
      {[[t.service, t.services[b.service]], [t.master, t.masters[b.master][0]], [t.when, `${t.days[b.day]}, ${time(b.slot)}–${time(b.slot + SERVICES[b.service][1])}`], [t.price, `$${SERVICES[b.service][0]}`]].map(([a, v]) => (
        <div key={a} className="flex justify-between gap-4"><dt className={muted}>{a}</dt><dd className="text-right font-medium">{v}</dd></div>
      ))}
    </dl>
  );

  return (
    <div className="min-h-svh bg-[#f7f3ef] text-[#1f1a17]">
      {/* Перемикач демо: сайт клієнта ↔ кабінет салону */}
      <div className="flex flex-wrap items-center gap-3 bg-[#1f1a17] px-4 py-2 text-sm text-white sm:px-6">
        <span className="hidden text-white/60 sm:inline">{t.demoBar}</span>
        <div className="flex rounded-full bg-white/10 p-1">
          {t.modes.map((m, i) => (
            <button key={m} type="button" aria-pressed={mode === i} onClick={() => { setMode(i); scrollTo(0, 0); }} className="h-10 rounded-full px-3 text-sm text-white/75 aria-pressed:bg-white aria-pressed:text-[#1f1a17] sm:px-4">{m}</button>
          ))}
        </div>
        <Link href="/cases" className="ml-auto inline-flex min-h-10 items-center text-white/70 underline-offset-4 hover:underline">← {t.site}</Link>
      </div>

      {mode === 0 ? (
        <>
          <header className="sticky top-0 z-20 border-b border-[#1f1a17]/8 bg-[#f7f3ef]/90 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
              <a href="#top" className="text-2xl font-semibold tracking-tight">{t.brand}<span className="text-[#9e3b5c]">.</span></a>
              <nav className={`hidden gap-6 text-sm md:flex ${muted}`}>
                {["services", "team", "contacts"].map((id, i) => <a key={id} href={`#${id}`} className="hover:text-[#1f1a17]">{t.nav[i]}</a>)}
              </nav>
              <a href="#book" className={`${primary} ml-auto h-11`}>{t.cta}</a>
            </div>
          </header>

          <section id="top" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
            <div>
              <p className="text-sm text-[#9e3b5c]">{t.tagline}</p>
              <h1 className="mt-3 text-5xl leading-[1.02] font-semibold tracking-tight text-balance md:text-7xl">{t.heroTitle}</h1>
              <p className={`mt-5 max-w-md text-lg ${muted}`}>{t.heroText}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#book" className={primary}>{t.cta}</a>
                <a href="#services" className={ghost}>{t.prices}</a>
              </div>
            </div>
            {/* Візуал: мʼякі «фото»-градієнти й картка найближчого вікна, як в інтерфейсі запису */}
            <div aria-hidden="true" className="relative aspect-[4/5] max-h-[560px] w-full justify-self-center md:aspect-square">
              <div className="absolute inset-y-0 right-0 w-[72%] rounded-[2.5rem] bg-[radial-gradient(80%_60%_at_30%_20%,#f3c9d6,transparent_60%),radial-gradient(70%_70%_at_80%_90%,#c98aa0,transparent_65%),linear-gradient(160deg,#ead7cf,#b8768d)]" />
              <div className="absolute bottom-[8%] left-0 w-[46%] rounded-[2rem] bg-[radial-gradient(70%_70%_at_30%_30%,#fbe9df,transparent_60%),linear-gradient(200deg,#e7cbb8,#9c6a58)] pb-[58%]" />
              <div className="absolute top-[10%] left-[4%] w-[62%] rounded-2xl bg-white p-4 shadow-[0_20px_50px_rgb(31_26_23/0.16)]">
                <p className={`text-xs ${muted}`}>{t.nextFree}</p>
                <div className="mt-3 flex items-center gap-3">{avatar(0)}<div><p className="text-sm font-semibold">{t.masters[0][0]} · {t.services[0]}</p><p className={`text-xs ${muted}`}>{t.days[0]}, 15:30 · ${SERVICES[0][0]}</p></div></div>
                <div className="mt-3 flex gap-1.5">{["15:30", "16:00", "17:30"].map((x, i) => <span key={x} className={`rounded-lg px-2.5 py-1.5 text-xs ${i ? "bg-[#f7f3ef]" : "bg-[#9e3b5c] text-white"}`}>{x}</span>)}</div>
              </div>
              <div className="absolute right-[6%] bottom-[14%] flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium shadow-[0_12px_30px_rgb(31_26_23/0.14)]">
                <span className="size-2 rounded-full bg-[#2f9e6a]" />✓ {t.booked}
              </div>
            </div>
          </section>

          <section id="services" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{t.prices}</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {t.groups.map(([g, ids]) => (
                <div key={g} className="rounded-3xl bg-white p-6">
                  <h3 className="text-lg font-semibold">{g}</h3>
                  <ul className="mt-4 grid gap-1">
                    {ids.map((i) => (
                      <li key={i}>
                        <a href="#book" onClick={() => { setService(i); setMaster(-1); setSlot(null); setStep(1); }} className="flex items-baseline justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors -mx-2 hover:bg-[#f7f3ef]">
                          <span>{t.services[i]}<span className={`block text-sm ${muted}`}>{SERVICES[i][1] * 30} {t.min}</span></span>
                          <span className="font-semibold">${SERVICES[i][0]}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section id="team" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{t.team}</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.masters.map(([n, r], m) => (
                <li key={n} className="flex flex-col rounded-3xl bg-white p-3">
                  <div className={`grid aspect-[4/3] place-items-center rounded-2xl border text-5xl font-semibold ${COLORS[m]}`}>{n[0]}</div>
                  <p className="mt-4 px-2 font-semibold">{n}</p>
                  <p className={`px-2 text-sm ${muted}`}>{r}</p>
                  <a href="#book" onClick={() => { setService(SKILLS[m][0]); setMaster(m); setSlot(null); setStep(2); }} className={`${ghost} mt-4 h-11`}>{t.bookTo} {t.gen[m]}</a>
                </li>
              ))}
            </ul>
          </section>

          <main id="book" className="mx-auto grid max-w-6xl scroll-mt-20 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{t.bookHead}</h2>
              <p className={`mt-4 max-w-sm ${muted}`}>{t.infoNote}</p>
            </div>

            <section aria-label={t.book} className="rounded-3xl bg-white p-5 shadow-[0_10px_40px_rgb(31_26_23/0.08)] md:p-8">
              {step < 4 && (
                <ol className="mb-6 grid grid-cols-4 gap-2">
                  {t.steps.map((s, i) => (
                    <li key={s} aria-current={step === i ? "step" : undefined} className={`border-t-2 pt-2 text-xs ${i <= step ? "border-[#9e3b5c] text-[#1f1a17]" : `border-[#1f1a17]/10 ${muted}`}`}>
                      <span className="hidden sm:inline">{i + 1}. </span>{s}
                    </li>
                  ))}
                </ol>
              )}

              {step === 0 && (
                <div className="grid gap-2">
                  {t.services.map((s, i) => (
                    <button key={s} type="button" aria-pressed={service === i} onClick={() => { setService(i); setMaster(-1); setSlot(null); setStep(1); }} className={card}>
                      <span><span className="font-medium">{s}</span><span className={`block text-sm ${muted}`}>{SERVICES[i][1] * 30} {t.min}</span></span>
                      <span className="font-semibold">${SERVICES[i][0]}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 1 && (
                <div className="grid gap-2">
                  <button type="button" aria-pressed={master === -1} onClick={() => { setMaster(-1); setSlot(null); setStep(2); }} className={card}>
                    <span><span className="font-medium">{t.any}</span><span className={`block text-sm ${muted}`}>{t.anyNote}</span></span>
                  </button>
                  {SKILLS.map((s, m) => s.includes(service) && (
                    <button key={m} type="button" aria-pressed={master === m} onClick={() => { setMaster(m); setSlot(null); setStep(2); }} className={card}>
                      <span className="flex items-center gap-3">{avatar(m)}<span><span className="font-medium">{t.masters[m][0]}</span><span className={`block text-sm ${muted}`}>{t.masters[m][1]}</span></span></span>
                    </button>
                  ))}
                  <button type="button" onClick={() => setStep(0)} className={`${ghost} mt-2 justify-self-start`}>← {t.back}</button>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5">
                  {dayChips(day, (d) => { setDay(d); setSlot(null); })}
                  {free.length ? (
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {free.map(([s, m]) => (
                        <button key={s} type="button" aria-pressed={slot?.[0] === s} onClick={() => setSlot([s, m])} className="h-11 rounded-xl border border-[#1f1a17]/12 text-sm transition-colors hover:border-[#1f1a17]/40 aria-pressed:border-[#9e3b5c] aria-pressed:bg-[#9e3b5c] aria-pressed:text-white">{time(s)}</button>
                      ))}
                    </div>
                  ) : (
                    <p className={muted}>{t.noSlots}</p>
                  )}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(1)} className={ghost}>← {t.back}</button>
                    <button type="button" disabled={!slot} onClick={() => setStep(3)} className={`${primary} ml-auto`}>{t.next}</button>
                  </div>
                </div>
              )}

              {step === 3 && slot && (
                <form onSubmit={submit} className="grid gap-4">
                  <div className="rounded-2xl bg-[#f7f3ef] p-4">{summary({ id: "", day, master: slot[1], service, slot: slot[0], client: "", phone: "" })}</div>
                  <label className="grid gap-1.5 text-sm">{t.name}<input required name="name" autoComplete="name" className={field} /></label>
                  <label className="grid gap-1.5 text-sm">{t.phone}<input required name="phone" type="tel" autoComplete="tel" placeholder="+380" className={field} /></label>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep(2)} className={ghost}>← {t.back}</button>
                    <button type="submit" className={`${primary} ml-auto`}>{t.book}</button>
                  </div>
                </form>
              )}

              {step === 4 && made && (
                <div className="grid gap-5">
                  <div>
                    <p className="text-2xl font-semibold">✓ {t.booked}</p>
                    <p className={`mt-2 text-sm ${muted}`}>{t.bookedNote}</p>
                  </div>
                  <div className="rounded-2xl bg-[#f7f3ef] p-4">{summary(made)}</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => { setAdminDay(made.day); setMode(1); scrollTo(0, 0); }} className={primary}>{t.seeAdmin}</button>
                    <button type="button" onClick={restart} className={ghost}>{t.again}</button>
                  </div>
                </div>
              )}
            </section>
          </main>

          <section id="contacts" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
            <div className="grid gap-8 rounded-3xl bg-[#1f1a17] p-6 text-white md:grid-cols-2 md:p-10">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{t.contacts}</h2>
                <dl className="mt-6 grid gap-4">
                  {t.info.map(([k, v]) => <div key={k}><dt className="text-sm text-white/55">{k}</dt><dd className="mt-0.5 text-lg">{v}</dd></div>)}
                </dl>
              </div>
              {/* Умовна мапа: вулиці й мітка салону */}
              <div aria-hidden="true" className="relative min-h-64 overflow-hidden rounded-2xl bg-[#2a2420]">
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_47%,rgb(255_255_255/0.08)_47%,rgb(255_255_255/0.08)_53%,transparent_53%),linear-gradient(0deg,transparent_30%,rgb(255_255_255/0.06)_30%,rgb(255_255_255/0.06)_34%,transparent_34%),linear-gradient(0deg,transparent_70%,rgb(255_255_255/0.06)_70%,rgb(255_255_255/0.06)_73%,transparent_73%)]" />
                <div className="absolute top-[38%] left-[56%] grid -translate-x-1/2 -translate-y-full place-items-center">
                  <span className="rounded-full bg-[#9e3b5c] px-3 py-1.5 text-sm font-semibold">{t.brand}</span>
                  <span className="mt-1 size-3 rounded-full border-2 border-white bg-[#9e3b5c]" />
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xl font-semibold tracking-tight">{t.brand}<span className="text-[#9e3b5c]">.</span></span>
            <h1 className={`text-sm ${muted}`}>{t.modes[1]}</h1>
            <button type="button" onClick={() => { restart(); setMode(0); setTimeout(() => scrollTo(0, (document.getElementById("book")?.offsetTop ?? 0) - 64)); }} className={`${primary} ml-auto h-10`}>{t.newBooking}</button>
          </div>
          <div className="mt-5">{dayChips(adminDay, setAdminDay)}</div>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[dayList.length, `${Math.round((used / (SLOTS * 4)) * 100)}%`, `$${dayList.reduce((s, b) => s + SERVICES[b.service][0], 0)}`, dayList.filter((b) => b.online).length].map((v, i) => (
              <div key={t.stats[i]} className="rounded-2xl bg-white p-4">
                <p className={`text-sm ${muted}`}>{t.stats[i]}</p>
                <p className="mt-1 text-2xl font-semibold">{v}</p>
              </div>
            ))}
          </div>

          <section aria-label={t.schedule} className="mt-5 overflow-x-auto rounded-2xl bg-white">
            <div className="grid min-w-[720px] grid-cols-[56px_repeat(4,1fr)]">
              <div className="border-b border-[#1f1a17]/8" />
              {t.masters.map(([n], m) => (
                <div key={n} className="flex items-center gap-2 border-b border-l border-[#1f1a17]/8 p-3 text-sm font-medium">{avatar(m, "size-8")}{n}</div>
              ))}
              <div className="relative" style={{ height: SLOTS * 32 }}>
                {Array.from({ length: SLOTS / 2 }, (_, h) => (
                  <span key={h} className={`absolute right-2 text-xs ${muted}`} style={{ top: h * 64 + 4 }}>{9 + h}:00</span>
                ))}
              </div>
              {t.masters.map(([n], m) => (
                <div key={n} className="relative border-l border-[#1f1a17]/8 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_63px,rgb(31_26_23/0.06)_63px,rgb(31_26_23/0.06)_64px)]" style={{ height: SLOTS * 32 }}>
                  {dayList.filter((b) => b.master === m).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => { setOpenId(b.id); dlg.current?.showModal(); }}
                      className={`absolute inset-x-1 overflow-hidden rounded-lg border px-2 py-1 text-left text-xs transition-shadow hover:shadow-md ${COLORS[m]} ${b.done ? "opacity-55" : ""} ${b.online ? "ring-2 ring-[#9e3b5c]" : ""}`}
                      style={{ top: b.slot * 32 + 2, height: SERVICES[b.service][1] * 32 - 4 }}
                    >
                      <span className="block truncate font-semibold">{time(b.slot)} · {b.client}</span>
                      <span className="block truncate">{t.services[b.service]}{b.online ? ` · ${t.onlineLabel}` : ""}{b.done ? ` · ${t.doneLabel}` : ""}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      <footer className={`mx-auto flex max-w-6xl flex-wrap items-center gap-4 border-t border-[#1f1a17]/10 px-4 py-6 text-sm sm:px-6 ${muted}`}>
        <p className="mr-auto max-w-md">{t.demo}</p>
        <button type="button" onClick={() => { localStorage.removeItem(key); setList(seed(t.clients)); restart(); setDay(0); setAdminDay(0); }} className="h-11 rounded-full border border-[#1f1a17]/15 px-4 hover:border-[#1f1a17]/40">{t.reset}</button>
      </footer>

      <dialog ref={dlg} aria-label={open?.client} onClose={() => setOpenId(null)} className="m-0 ml-auto h-dvh max-h-none w-full max-w-md border-l border-[#1f1a17]/10 bg-white p-0 text-[#1f1a17] backdrop:bg-black/30">
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-[#1f1a17]/10 px-5 py-4">
              <h2 className="font-semibold">{open.client}</h2>
              <button type="button" onClick={() => dlg.current?.close()} className={`h-10 px-2 text-sm ${muted}`}>{t.close}</button>
            </div>
            <div className="grid flex-1 content-start gap-4 p-5">
              <a href={`tel:${open.phone.replace(/\s/g, "")}`} className="text-sm text-[#9e3b5c] underline-offset-4 hover:underline">{open.phone}</a>
              {summary(open)}
            </div>
            <div className="grid gap-2 border-t border-[#1f1a17]/10 p-5">
              {!open.done && <button type="button" onClick={() => { save(list.map((b) => (b.id === open.id ? { ...b, done: true } : b))); dlg.current?.close(); }} className={primary}>{t.came}</button>}
              <button type="button" onClick={() => { save(list.filter((b) => b.id !== open.id)); dlg.current?.close(); }} className={ghost}>{t.cancel}</button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
