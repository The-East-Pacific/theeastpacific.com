export interface CardFact {
	key: string;
	label: string;
	value: string;
}

export interface CardEntity {
	id: string;
	name: string;
	kindLabel: string;
	status: string;
	facts: CardFact[];
	omittedNotes: string[];
	available: boolean;
	wikiTitle: string;
	wikiUrl: string;
	revisionId: string | number;
}

export interface CardDataSet {
	generatedAt: string;
	note: string;
	entities: CardEntity[];
}

export type CardFormat = 'signature' | 'profile';

export const CARD_FORMATS: Record<
	CardFormat,
	{ width: number; height: number; label: string; hint: string }
> = {
	signature: {
		width: 600,
		height: 200,
		label: 'Forum signature',
		hint: '600 × 200 · downloaded at 2× (1200 × 400)'
	},
	profile: {
		width: 480,
		height: 600,
		label: 'Profile card',
		hint: '480 × 600 · downloaded at 2× (960 × 1200)'
	}
};

const COLORS = {
	paper: '#F2F2F0',
	ink: '#281F24',
	jewel: '#1A6F34',
	lemon: '#F5E423',
	nymph: '#6EA7A1',
	line: '#DCDAD4',
	muted: '#6D6469',
	white: '#FFFFFF'
};

const FONT_DISPLAY = '"League Spartan", "Segoe UI", sans-serif';
const FONT_BODY = '"Sora", "Segoe UI", sans-serif';
const FONT_ACCENT = '"Climate Crisis", "League Spartan", sans-serif';

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

function setFont(ctx: Ctx, weight: number | string, size: number, family: string, italic = false) {
	ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
}

function setSpacing(ctx: Ctx, px: number) {
	if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
}

function fittedText(
	ctx: Ctx,
	text: string,
	maxWidth: number,
	baseSize: number,
	minSize: number,
	weight: number | string,
	family: string
): { text: string; size: number } {
	let size = baseSize;
	let value = text;
	while (size >= minSize) {
		setFont(ctx, weight, size, family);
		if (ctx.measureText(value).width <= maxWidth) return { text: value, size };
		size -= 0.5;
	}
	setFont(ctx, weight, minSize, family);
	while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) value = value.slice(0, -1);
	return { text: `${value.trimEnd()}…`, size: minSize };
}

function drawFitted(
	ctx: Ctx,
	text: string,
	x: number,
	y: number,
	maxWidth: number,
	baseSize: number,
	minSize: number,
	weight: number | string,
	family: string,
	color: string,
	align: CanvasTextAlign = 'left'
) {
	const fitted = fittedText(ctx, text, maxWidth, baseSize, minSize, weight, family);
	setFont(ctx, weight, fitted.size, family);
	ctx.fillStyle = color;
	ctx.textAlign = align;
	ctx.fillText(fitted.text, x, y);
	ctx.textAlign = 'left';
}

function drawSmallCaps(
	ctx: Ctx,
	text: string,
	x: number,
	y: number,
	options: {
		size?: number;
		color?: string;
		align?: CanvasTextAlign;
		weight?: number;
		spacing?: number;
		maxWidth?: number;
	}
) {
	const { size = 8.5, color = COLORS.muted, align = 'left', weight = 800, spacing = 1.1, maxWidth } = options;
	setSpacing(ctx, spacing);
	const value = text.toUpperCase();
	setFont(ctx, weight, size, FONT_BODY);
	if (maxWidth) {
		const fitted = fittedText(ctx, value, maxWidth, size, 7, weight, FONT_BODY);
		setFont(ctx, weight, fitted.size, FONT_BODY);
		ctx.fillStyle = color;
		ctx.textAlign = align;
		ctx.fillText(fitted.text, x, y);
	} else {
		ctx.fillStyle = color;
		ctx.textAlign = align;
		ctx.fillText(value, x, y);
	}
	ctx.textAlign = 'left';
	setSpacing(ctx, 0);
}

function drawWrapped(
	ctx: Ctx,
	text: string,
	x: number,
	y: number,
	maxWidth: number,
	lineHeight: number,
	size: number,
	color: string,
	weight: number | string = 400
): number {
	setFont(ctx, weight, size, FONT_BODY);
	ctx.fillStyle = color;
	ctx.textAlign = 'left';
	const words = text.split(/\s+/);
	let line = '';
	let cursorY = y;
	for (const word of words) {
		const test = line ? `${line} ${word}` : word;
		if (ctx.measureText(test).width > maxWidth && line) {
			ctx.fillText(line, x, cursorY);
			line = word;
			cursorY += lineHeight;
		} else {
			line = test;
		}
	}
	if (line) {
		ctx.fillText(line, x, cursorY);
		cursorY += lineHeight;
	}
	return cursorY;
}

function drawIcon(
	ctx: Ctx,
	icon: HTMLImageElement | null | undefined,
	cx: number,
	cy: number,
	radius: number
) {
	ctx.save();
	ctx.beginPath();
	ctx.arc(cx, cy, radius, 0, Math.PI * 2);
	ctx.closePath();
	ctx.clip();
	if (icon && icon.complete && icon.naturalWidth > 0) {
		const side = Math.min(icon.naturalWidth, icon.naturalHeight);
		const sx = (icon.naturalWidth - side) / 2;
		const sy = (icon.naturalHeight - side) / 2;
		ctx.drawImage(icon, sx, sy, side, side, cx - radius, cy - radius, radius * 2, radius * 2);
	} else {
		ctx.fillStyle = COLORS.paper;
		ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
		setFont(ctx, 400, radius, FONT_ACCENT);
		ctx.fillStyle = COLORS.jewel;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('U', cx, cy + 1);
		ctx.textAlign = 'left';
		ctx.textBaseline = 'alphabetic';
	}
	ctx.restore();
	ctx.beginPath();
	ctx.arc(cx, cy, radius, 0, Math.PI * 2);
	ctx.strokeStyle = COLORS.line;
	ctx.lineWidth = 1;
	ctx.stroke();
}

function drawFact(
	ctx: Ctx,
	label: string,
	value: string,
	x: number,
	baseline: number,
	maxWidth: number,
	valueSize: number
) {
	drawSmallCaps(ctx, label, x, baseline, {
		size: 7.8,
		spacing: 0.9,
		color: COLORS.muted,
		maxWidth
	});
	drawFitted(ctx, value, x, baseline + valueSize + 1, maxWidth, valueSize, 9, 600, FONT_BODY, COLORS.ink);
}

function setupCanvas(canvas: HTMLCanvasElement, width: number, height: number, scale: number) {
	canvas.width = Math.round(width * scale);
	canvas.height = Math.round(height * scale);
	const ctx = canvas.getContext('2d') as Ctx | null;
	if (!ctx) throw new Error('Canvas 2D is not available in this browser.');
	ctx.setTransform(scale, 0, 0, scale, 0, 0);
	ctx.imageSmoothingEnabled = true;
	ctx.textBaseline = 'alphabetic';
	return ctx;
}

function drawSignature(
	ctx: Ctx,
	entity: CardEntity,
	icon: HTMLImageElement | null | undefined
) {
	const { width: W, height: H } = CARD_FORMATS.signature;

	ctx.fillStyle = COLORS.paper;
	ctx.fillRect(0, 0, W, H);

	// Top rule: Jewel with a short Ripe Lemon end.
	ctx.fillStyle = COLORS.jewel;
	ctx.fillRect(0, 0, W, 6);
	ctx.fillStyle = COLORS.lemon;
	ctx.fillRect(W - 56, 0, 56, 6);

	// Border.
	ctx.strokeStyle = COLORS.ink;
	ctx.lineWidth = 1;
	ctx.strokeRect(0.5, 0.5, W - 1, H - 1);

	drawSmallCaps(ctx, 'Urth Snapshot', 22, 25, { size: 8.5, spacing: 1.3, color: COLORS.muted });
	drawIcon(ctx, icon, W - 38, 39, 16);
	drawSmallCaps(ctx, entity.kindLabel, W - 62, 41, {
		size: 8.5,
		spacing: 1,
		color: COLORS.jewel,
		align: 'right',
		maxWidth: W - 62 - 22 - 150
	});

	drawFitted(ctx, entity.name, 22, 57, W - 22 - 22 - 48, 27, 17, 900, FONT_DISPLAY, COLORS.ink);

	ctx.strokeStyle = COLORS.line;
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.moveTo(22, 66.5);
	ctx.lineTo(W - 22, 66.5);
	ctx.stroke();

	const facts = entity.facts.slice(0, 8);
	const colWidth = (W - 44 - 22) / 2;
	const colX = [22, 22 + colWidth + 22];
	const top = 82;
	const rowStep = 24.5;
	facts.forEach((fact, index) => {
		const col = index % 2;
		const row = Math.floor(index / 2);
		drawFact(ctx, fact.label, fact.value, colX[col], top + row * rowStep, colWidth, 11.5);
	});
	if (facts.length === 0) {
		drawFitted(
			ctx,
			'No usable pilot data for this page yet.',
			22,
			96,
			W - 44,
			12,
			10,
			500,
			FONT_BODY,
			COLORS.muted
		);
	}

	// Footer rule and imprint.
	ctx.strokeStyle = COLORS.line;
	ctx.beginPath();
	ctx.moveTo(22, H - 25.5);
	ctx.lineTo(W - 22, H - 25.5);
	ctx.stroke();
	drawFitted(
		ctx,
		'Pilot data from public TEPwiki · awaiting Snapshot Review',
		22,
		H - 12,
		330,
		8.5,
		7.5,
		500,
		FONT_BODY,
		COLORS.muted
	);
	drawFitted(ctx, 'urth.tep.one', W - 22, H - 12, 80, 8.5, 7.5, 600, FONT_BODY, COLORS.muted, 'right');
}

function drawProfile(
	ctx: Ctx,
	entity: CardEntity,
	icon: HTMLImageElement | null | undefined
) {
	const { width: W, height: H } = CARD_FORMATS.profile;
	const pad = 24;

	ctx.fillStyle = COLORS.paper;
	ctx.fillRect(0, 0, W, H);

	// Header band.
	ctx.fillStyle = COLORS.jewel;
	ctx.fillRect(0, 0, W, 118);
	ctx.fillStyle = COLORS.lemon;
	ctx.fillRect(0, 118, W, 6);

	drawSmallCaps(ctx, 'Urth Snapshot', pad, 29, {
		size: 8.5,
		spacing: 1.3,
		color: 'rgba(242,242,240,0.78)'
	});
	drawIcon(ctx, icon, W - pad - 18, 38, 18);

	drawFitted(ctx, entity.name, pad, 78, W - pad * 2, 32, 20, 900, FONT_DISPLAY, COLORS.paper);
	drawSmallCaps(ctx, entity.kindLabel, pad, 100, {
		size: 9,
		spacing: 1.1,
		color: 'rgba(242,242,240,0.8)'
	});

	// Border around whole card.
	ctx.strokeStyle = COLORS.ink;
	ctx.lineWidth = 1;
	ctx.strokeRect(0.5, 0.5, W - 1, H - 1);

	// Facts in two columns.
	const facts = entity.facts.slice(0, 8);
	const colWidth = (W - pad * 2 - 22) / 2;
	const colX = [pad, pad + colWidth + 22];
	const top = 160;
	const rowStep = 45;
	facts.forEach((fact, index) => {
		const col = index % 2;
		const row = Math.floor(index / 2);
		drawFact(ctx, fact.label, fact.value, colX[col], top + row * rowStep, colWidth, 13);
	});
	if (facts.length === 0) {
		drawFitted(ctx, 'No usable pilot data for this page yet.', pad, top + 4, W - pad * 2, 13, 10, 500, FONT_BODY, COLORS.muted);
	}

	// Review notes.
	const noteTop = 318;
	ctx.strokeStyle = COLORS.line;
	ctx.beginPath();
	ctx.moveTo(pad, noteTop - 14.5);
	ctx.lineTo(W - pad, noteTop - 14.5);
	ctx.stroke();

	if (entity.omittedNotes.length > 0) {
		drawSmallCaps(ctx, 'Not shown yet', pad, noteTop + 4, { size: 8, spacing: 1, color: COLORS.muted });
		drawWrapped(ctx, entity.omittedNotes.join(' '), pad, noteTop + 20, W - pad * 2, 16, 11.5, COLORS.muted);
	} else {
		drawWrapped(
			ctx,
			'Figures come from the pilot dataset. Nothing on this card is approved canon until Snapshot Review is complete.',
			pad,
			noteTop + 4,
			W - pad * 2,
			17,
			11.5,
			COLORS.muted
		);
	}

	// Footer.
	const footY = H - 66;
	ctx.strokeStyle = COLORS.line;
	ctx.beginPath();
	ctx.moveTo(pad, footY + 0.5);
	ctx.lineTo(W - pad, footY + 0.5);
	ctx.stroke();
	drawSmallCaps(ctx, 'Urth · A TEP community', pad, footY + 20, { size: 8, spacing: 1.1, color: COLORS.muted });
	drawFitted(
		ctx,
		'Pilot data from public TEPwiki · not an official document',
		pad,
		footY + 36,
		W - pad * 2 - 86,
		9.5,
		8,
		500,
		FONT_BODY,
		COLORS.muted
	);
	drawFitted(ctx, 'urth.tep.one', W - pad, footY + 36, 80, 9.5, 8, 600, FONT_BODY, COLORS.jewel, 'right');

	// Small accent line at the very bottom.
	ctx.fillStyle = COLORS.jewel;
	ctx.fillRect(0, H - 4, W, 4);
}

export async function drawSnapshotCard(
	canvas: HTMLCanvasElement,
	entity: CardEntity,
	format: CardFormat,
	icon?: HTMLImageElement | null,
	scale = 2
) {
	const size = CARD_FORMATS[format];
	if (typeof document !== 'undefined' && document.fonts?.ready) {
		await document.fonts.ready;
	}
	const ctx = setupCanvas(canvas, size.width, size.height, scale);
	if (format === 'signature') {
		drawSignature(ctx, entity, icon);
	} else {
		drawProfile(ctx, entity, icon);
	}
}
