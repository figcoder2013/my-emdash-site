import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { getEmDashCollection } from "emdash";

export const prerender = false;

const VRSTE: Record<string, string> = {
	termin: "Zakazivanje pregleda u Tuzli",
	inostranstvo: "Stručno mišljenje iz inostranstva",
	pitanje: "Drugo pitanje",
};
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const json = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const POST: APIRoute = async ({ request, locals }) => {
	let b: Record<string, unknown>;
	try {
		b = await request.json();
	} catch {
		return json({ ok: false }, 400);
	}
	// Zamka za botove: nevidljivo polje mora ostati prazno, a forma se ne popunjava za manje od 2 sekunde.
	if (clip(b.website, 50) !== "" || Number(b.ms) < 2000) return json({ ok: true });

	const name = clip(b.name, 120);
	const contact = clip(b.contact, 160);
	if (!name || !contact || b.ok !== true) return json({ ok: false }, 400);

	const emdash = (locals as any).emdash;
	if (!emdash?.handleContentCreate) return json({ ok: false }, 500);
	const type = VRSTE[String(b.type)] ?? VRSTE.pitanje;
	const slug = `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
	const result = await emdash.handleContentCreate("poruke", {
		slug,
		status: "draft",
		data: {
			title: name,
			kontakt: contact,
			vrsta: type,
			drzava: clip(b.country, 80),
			poruka: clip(b.msg, 4000),
		},
	});
	if (!result?.success) return json({ ok: false }, 500);

	// Obavještenje na e-poštu (Resend). Poruka je već sačuvana u adminu, pa greška ovdje ne ruši slanje.
	try {
		const key = (env as any).RESEND_API_KEY as string | undefined;
		if (key) {
			let to = "zeljko.kolektiv@gmail.com";
			try {
				const { entries } = await getEmDashCollection("naslovna", { limit: 1 });
				const v = String((entries?.[0]?.data as any)?.email_poruke ?? "").trim();
				if (v) to = v;
			} catch {}
			const isMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
			const text = [
				`Nova poruka s sajta`,
				``,
				`Ime i prezime: ${name}`,
				`Kontakt: ${contact}`,
				`Razlog: ${type}`,
				clip(b.country, 80) ? `Država: ${clip(b.country, 80)}` : "",
				``,
				clip(b.msg, 4000) || "(bez teksta poruke)",
			].filter((x, i) => x !== "" || i === 1 || i === 6).join("\n");
			const r = await fetch("https://api.resend.com/emails", {
				method: "POST",
				headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
				body: JSON.stringify({
					from: ((env as any).MAIL_FROM as string) || "ORL sajt <onboarding@resend.dev>",
					to: [to],
					subject: `Nova poruka: ${name} (${type})`,
					text,
					...(isMail ? { reply_to: contact } : {}),
				}),
			});
			if (!r.ok) console.error("Resend greška", r.status, await r.text());
		}
	} catch (e) {
		console.error("Slanje e-pošte nije uspjelo", e);
	}
	return json({ ok: true });
};
