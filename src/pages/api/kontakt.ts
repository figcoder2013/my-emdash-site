import type { APIRoute } from "astro";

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
	return result?.success ? json({ ok: true }) : json({ ok: false }, 500);
};
