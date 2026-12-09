import {
  CAMPUS_FACULTIES,
  STUDENT_AVATARS,
  getContributionRank,
} from '../data/mockData';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawAvatarPortrait(ctx, x, y, size, avatarId, bgColor, emoji) {
  // Shadow
  drawRoundedRect(ctx, x + 6, y + 6, size, size, 32);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  // Base Box
  drawRoundedRect(ctx, x, y, size, size, 32);
  ctx.fillStyle = bgColor || '#FEF08A';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  // Simple stylized character illustration on Canvas
  const cx = x + size / 2;
  const cy = y + size / 2;

  // Shoulders
  ctx.beginPath();
  ctx.arc(cx, y + size + 8, size * 0.36, Math.PI, 0, false);
  ctx.fillStyle = '#1D4ED8';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(cx, cy - 4, size * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = '#FDE68A';
  ctx.fill();
  ctx.stroke();

  // Hair / Hat accent by avatarId
  ctx.beginPath();
  ctx.arc(cx, cy - 10, size * 0.25, Math.PI, 0, false);
  ctx.fillStyle =
    avatarId === 'parkir'
      ? '#EF4444'
      : avatarId === 'senja'
      ? '#9333EA'
      : avatarId === 'kantin'
      ? '#F59E0B'
      : '#0F172A';
  ctx.fill();
  ctx.stroke();

  // Eyes & Smile
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(cx - 14, cy - 2, 4.2, 0, Math.PI * 2);
  ctx.arc(cx + 14, cy - 2, 4.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + 8, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  // Corner Emoji Badge
  ctx.font = '34px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(emoji || '🎓', x + size - 24, y + 36);
}

function drawKtmCardOnCanvas(ctx, cardX, cardY, cardW, cardH, profile) {
  const faculty =
    CAMPUS_FACULTIES.find((f) => f.id === profile.majorId) || CAMPUS_FACULTIES[0];
  const avatar =
    STUDENT_AVATARS.find((a) => a.id === profile.avatarId) || STUDENT_AVATARS[0];
  const rank = getContributionRank(profile);

  // Hard Comic Offset Shadow
  drawRoundedRect(ctx, cardX + 14, cardY + 14, cardW, cardH, 44);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  // Card Base
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fillStyle = '#FFFDF5';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  // Header Band
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.clip();
  ctx.fillStyle = faculty.color;
  ctx.fillRect(cardX, cardY, cardW, 134);
  ctx.beginPath();
  ctx.moveTo(cardX, cardY + 134);
  ctx.lineTo(cardX + cardW, cardY + 134);
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();
  ctx.restore();

  // Header Emblem
  drawRoundedRect(ctx, cardX + 38, cardY + 28, 78, 78, 22);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();
  ctx.font = 'bold 40px "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🎓', cardX + 77, cardY + 80);

  // Header Titles
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FEF08A';
  ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KARTU TANDA MAHASISWA DIGITAL', cardX + 136, cardY + 58);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 42px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KAMPUS KOMEN', cardX + 136, cardY + 104);

  // Year Pill
  drawRoundedRect(ctx, cardX + cardW - 156, cardY + 42, 118, 50, 16);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.fillStyle = '#FACC15';
  ctx.textAlign = 'center';
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.fillText('2026', cardX + cardW - 97, cardY + 76);

  // Avatar Portrait
  drawAvatarPortrait(
    ctx,
    cardX + 42,
    cardY + 172,
    184,
    avatar.id,
    profile.avatarBg || avatar.defaultBg,
    avatar.emoji
  );

  // Rank Badge Pill
  const rankX = cardX + 258;
  const rankY = cardY + 174;
  const rankText = `${rank.emoji} GELAR: ${rank.title.toUpperCase()}`;
  ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
  const rankW = Math.min(cardW - 296, ctx.measureText(rankText).width + 44);
  drawRoundedRect(ctx, rankX, rankY, rankW, 46, 23);
  ctx.fillStyle = rank.badgeHex;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'left';
  ctx.fillText(rankText, rankX + 20, rankY + 31);

  // Display Name & Username
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 46px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    (profile.displayName || 'Warga Kampus').slice(0, 22),
    rankX,
    cardY + 278
  );

  ctx.fillStyle = '#1D4ED8';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(profile.username || '@warga.kampus', rankX, cardY + 322);

  // Info Boxes (NIM & Fakultas)
  const boxY = cardY + 388;
  const boxW = (cardW - 108) / 2;
  const boxH = 114;

  // Box 1: NIM
  drawRoundedRect(ctx, cardX + 42, boxY, boxW, boxH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('NOMOR INDUK (NIM)', cardX + 68, boxY + 40);
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.fillText(profile.nim || '2026-KK-0001', cardX + 68, boxY + 86);

  // Box 2: Fakultas / Kubu
  const box2X = cardX + 66 + boxW;
  drawRoundedRect(ctx, box2X, boxY, boxW, boxH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = '800 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FAKULTAS / KUBU', box2X + 26, boxY + 40);
  ctx.fillStyle = faculty.color;
  ctx.font = '900 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${faculty.icon} ${faculty.name}`, box2X + 26, boxY + 86);

  // Footer Barcode & Motto
  ctx.fillStyle = '#475569';
  ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${faculty.motto}  •  Aktif sejak ${profile.joinedAt || '2026'}`,
    cardX + 44,
    cardY + 566
  );

  // Stylized Barcode
  let bx = cardX + cardW - 210;
  const bars = [6, 3, 4, 2, 7, 4, 2, 5, 6, 3, 4, 2, 7];
  bars.forEach((bw) => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(bx, cardY + 530, bw, 46);
    bx += bw + 6;
  });
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export async function downloadKtmCardPng(profile) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  // Subtle cream dot background
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawKtmCardOnCanvas(ctx, 44, 30, 980, 606, profile);

  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) return false;
  const safeNim = (profile.nim || '2026-KK').replace(/[^a-zA-Z0-9-]/g, '');
  triggerBlobDownload(blob, `KTM-KampusKomen-${safeNim}.png`);
  return true;
}

export async function shareOrDownloadStoryPng(profile, episodeBadge = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Vibrant Story Gradient Background
  const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
  grad.addColorStop(0, '#1D4ED8');
  grad.addColorStop(0.55, '#312E81');
  grad.addColorStop(1, '#0F172A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1920);

  // Decorative Halftone Dots
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 60; y < 1880; y += 64) {
    for (let x = 60; x < 1040; x += 64) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top Story Pill
  drawRoundedRect(ctx, 220, 170, 640, 74, 37);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.font = '900 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('🎓 RESMI WARGA KAMPUS KOMEN!', 540, 218);

  // Story Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 66px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Follow = Jadi Mahasiswa', 540, 340);

  ctx.fillStyle = '#BAE6FD';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Cek kubu fakultasku & bantu misi cerita di web!', 540, 400);

  // Center KTM Card
  drawKtmCardOnCanvas(ctx, 50, 520, 980, 606, profile);

  // Bottom CTA Banner
  drawRoundedRect(ctx, 90, 1260, 900, 170, 36);
  ctx.fillStyle = '#FEF08A';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  ctx.fillStyle = '#DC2626';
  ctx.font = '900 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    episodeBadge || 'EPISODE 1: KRISIS PARKIRAN & RUANG SIDANG',
    540,
    1325
  );
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Ikut Voting & Ambil KTM Gratis di Bio TikTok!', 540, 1385);

  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) return { mode: 'failed' };

  const safeNim = (profile.nim || '2026-KK').replace(/[^a-zA-Z0-9-]/g, '');
  const filename = `Story-KampusKomen-${safeNim}.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  // Try Native Mobile Web Share API if supported
  if (
    typeof navigator !== 'undefined' &&
    navigator.canShare &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: 'KTM Digital Kampus Komen',
        text: `Aku resmi terdaftar di Kampus Komen (${profile.nim})! Yuk gabung kubu fakultasmu!`,
        files: [file],
      });
      return { mode: 'shared' };
    } catch (err) {
      if (err?.name === 'AbortError') return { mode: 'cancelled' };
    }
  }

  triggerBlobDownload(blob, filename);
  return { mode: 'downloaded' };
}
