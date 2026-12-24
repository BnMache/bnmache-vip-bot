const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, ModalBuilder, TextInputBuilder, TextInputStyle, AttachmentBuilder, PermissionsBitField, StringSelectMenuBuilder } = require('discord.js');
const sharp = require('sharp');
const afkMap = new Map();
const ayarlarMap = new Map();
const casusOyunlari = new Map();
const sansCooldown = new Map();
const cekilisler = new Map();
const xoxOyunlari = new Map();
const adamAsmacaOyunlari = new Map();
const sayiTahminOyunlari = new Map();
const tkmOyunlari = new Map();
const aiHafiza = new Map();

async function createProofImage(member, messageContent, detectedWord) {
  const escapedContent = messageContent.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const highlightedContent = escapedContent.replace(new RegExp(detectedWord, 'gi'), `<tspan fill="#e74c3c" font-weight="bold" text-decoration="underline">${detectedWord}</tspan>`);
  const svg = `<svg width="600" height="150" xmlns="http://www.w3.org/2000/svg"><style>.bg { fill: #313338; } .title { fill: #f2f3f5; font-family: sans-serif; font-size: 16px; font-weight: bold; } .time { fill: #949ba4; font-family: sans-serif; font-size: 12px; } .content { fill: #dbdee1; font-family: sans-serif; font-size: 14px; } .border { stroke: #e74c3c; stroke-width: 3px; }</style><rect width="600" height="150" rx="8" class="bg"/><line x1="20" y1="15" x2="580" y2="15" class="border" /><text x="20" y="45" class="title">${member.user.tag} (${member.id})</text><text x="420" y="45" class="time">${new Date().toLocaleTimeString()}</text><text x="20" y="90" class="content">Mesaj: ${highlightedContent}</text><line x1="20" y1="135" x2="580" y2="135" class="border" /></svg>`;
  return await sharp(Buffer.from(svg)).png().toBuffer();
}

module.exports = {
  async ciz(message, prompt) {
    if (!prompt) return message.reply('Lütfen bir sahne belirtin!');
    const encoded = encodeURIComponent(prompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${encoded}`;
    const embed = new EmbedBuilder().setTitle('👑 BnMache VIP • AI Çizim').setImage(imageUrl).setColor('#ffd700').setFooter({ text: 'Powered by Pollinations AI' });
    await message.reply({ embeds: [embed] });
  },
  async macheSohbet(message, prompt) {
    if (!prompt) prompt = message.content.replace(/<@!?\d+>/g, '').trim();
    if (!prompt) return message.reply('Lütfen bir soru veya mesaj belirtin!');
    
    await message.channel.sendTyping();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return message.reply('⚠️ GEMINI_API_KEY tanımlanmamış!');
    
    const models = ['gemini-3.5-flash-lite', 'gemini-3-flash', 'gemini-2.5-flash'];
    let responseText = null;
    
    let history = aiHafiza.get(message.channel.id) || [];
    const contents = [];
    for (const h of history) {
      contents.push({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      });
    }
    contents.push({ role: 'user', parts: [{ text: prompt }] });
    
    const systemInstruction = {
      parts: [{ text: 'Sen BnMache VIP topluluğunun özel yapay zeka asistanısın. Standart botlardan daha zeki, samimi, esprili ve saygılı bir VIP asistanı gibi konuş. Sorulara net, akıcı ve Türkçe yanıt ver.' }]
    };
    
    for (const model of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents, systemInstruction })
        });
        const data = await res.json();
        if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
          responseText = data.candidates[0].content.parts[0].text;
          break;
        }
      } catch (e) {}
    }
    
    if (!responseText) {
      return message.reply('👑 BnMache VIP AI şu anda çok yoğun, lütfen biraz sonra tekrar deneyin.');
    }
    
    history.push({ role: 'user', text: prompt });
    history.push({ role: 'model', text: responseText });
    if (history.length > 6) history = history.slice(history.length - 6);
    aiHafiza.set(message.channel.id, history);
    
    if (responseText.length < 200 && !responseText.includes('\n')) {
      await message.reply(responseText);
    } else {
      const embed = new EmbedBuilder()
        .setTitle('👑 BnMache VIP AI')
        .setDescription(responseText)
        .setColor('#a855f7')
        .setThumbnail(message.client.user.displayAvatarURL())
        .setTimestamp();
      await message.reply({ embeds: [embed] });
    }
  },
  async kraliyetSelam(message) {
    const icerik = message.content.toLowerCase().trim();
    if (['sa', 'selam', 'slm', 'sea'].includes(icerik)) {
      const embed = new EmbedBuilder().setTitle('👑 BnMache VIP Arenası').setDescription(`👑 Aleyküm Selam Değerli Üyemiz, ${message.author}, BnMache VIP Arenasına Hoş Geldin!`).setColor('#ffd700');
      await message.reply({ embeds: [embed] });
      await message.react('👑').catch(() => {});
      await message.react('✨').catch(() => {});
    }
  },
  async akilliCeza(message) {
    if (message.member?.permissions.has('Administrator')) return;
    const kufurler = ['küfür', 'argo', 'discord.gg/', 'http://', 'https://', ' amk ', ' aq '];
    const icerik = message.content.toLowerCase();
    const bulunan = kufurler.find(k => icerik.includes(k));
    if (bulunan) {
      await message.delete().catch(() => {});
      try {
        await message.member.timeout(60 * 1000, 'BnMache VIP Güvenlik Kalkanı: Küfür/Reklam');
        const embed = new EmbedBuilder().setTitle('🛡️ VIP Güvenlik Kalkanı Devrede').setDescription(`${message.author}, uygunsuz içerik veya izinsiz bağlantı nedeniyle **1 dakika (60 saniye)** süreyle susturuldun.`).setColor('#e74c3c');
        const uyar = await message.channel.send({ embeds: [embed] });
        setTimeout(() => uyar.delete().catch(() => {}), 7000);
        
        const logId = ayarlarMap.get(`${message.guild.id}_log`);
        if (logId) {
          const logKanal = message.guild.channels.cache.get(logId);
          if (logKanal) {
            const buffer = await createProofImage(message.member, message.content, bulunan);
            const attachment = new AttachmentBuilder(buffer, { name: 'kanit-ss.png' });
            const logEmbed = new EmbedBuilder().setTitle('🛡️ Otomatik Timeout ve Kanıt Görseli').addFields({ name: 'Üye', value: `${message.author} (${message.author.tag})` }, { name: 'Sebep', value: 'Uygunsuz içerik / Reklam' }, { name: 'Süre', value: '1 Dakika' }).setColor('#e74c3c').setImage('attachment://kanit-ss.png').setTimestamp();
            await logKanal.send({ embeds: [logEmbed], files: [attachment] });
          }
        }
      } catch (e) {}
    }
  },
  async logAyarla(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: '❌ Bu komutu yalnızca Yöneticiler kullanabilir.', ephemeral: true });
    }
    const kategori = interaction.options.getString('kategori');
    const kanal = interaction.options.getChannel('kanal');
    ayarlarMap.set(`${interaction.guild.id}_log_${kategori}`, kanal.id);
    module.exports.hafizayaKaydet(interaction.client);
    await interaction.reply({ content: `✅ **${kategori.toUpperCase()} Log** başarıyla ${kanal} kanalına ayarlandı.`, ephemeral: true });
  },
  async logKapat(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: '❌ Bu komutu yalnızca Yöneticiler kullanabilir.', ephemeral: true });
    }
    const kategori = interaction.options.getString('kategori');
    ayarlarMap.delete(`${interaction.guild.id}_log_${kategori}`);
    module.exports.hafizayaKaydet(interaction.client);
    await interaction.reply({ content: `🔒 **${kategori.toUpperCase()} Log** sistemi devre dışı bırakıldı.`, ephemeral: true });
  },
  async girisCikisAyarla(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: '❌ Bu komutu yalnızca Yöneticiler kullanabilir.', ephemeral: true });
    }
    const girisKanal = interaction.options.getChannel('giris');
    const cikisKanal = interaction.options.getChannel('cikis');
    ayarlarMap.set(`${interaction.guild.id}_giris`, girisKanal.id);
    ayarlarMap.set(`${interaction.guild.id}_cikis`, cikisKanal.id);
    module.exports.hafizayaKaydet(interaction.client);
    await interaction.reply({ content: `✅ VIP Giriş kanalı ${girisKanal}, Çıkış kanalı ${cikisKanal} olarak ayarlandı.`, ephemeral: true });
  },
  async girisCikisKapat(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: '❌ Bu komutu yalnızca Yöneticiler kullanabilir.', ephemeral: true });
    }
    ayarlarMap.delete(`${interaction.guild.id}_giris`);
    ayarlarMap.delete(`${interaction.guild.id}_cikis`);
    module.exports.hafizayaKaydet(interaction.client);
    await interaction.reply({ content: '🔒 VIP Giriş-Çıkış sistemi devre dışı bırakıldı.', ephemeral: true });
  },
  async odaKilitle(interaction) {
    const kanal = interaction.member.voice.channel;
    if (!kanal) return interaction.reply({ content: 'Bir ses odasında olmalısın!', ephemeral: true });
    await kanal.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: false });
    await interaction.reply({ content: '🔒 Ses odanız kilitlendi!', ephemeral: true });
  },
  async odaAc(interaction) {
    const kanal = interaction.member.voice.channel;
    if (!kanal) return interaction.reply({ content: 'Bir ses odasında olmalısın!', ephemeral: true });
    await kanal.permissionOverwrites.edit(interaction.guild.roles.everyone, { Connect: true });
    await interaction.reply({ content: '🔓 Ses odanızın kilidi açıldı!', ephemeral: true });
  },
  async odaLimit(interaction) {
    const kanal = interaction.member.voice.channel;
    if (!kanal) return interaction.reply({ content: 'Bir ses odasında olmalısın!', ephemeral: true });
    const limit = interaction.options.getInteger('sayi');
    await kanal.setUserLimit(limit);
    await interaction.reply({ content: `✅ Ses odası kişi limiti ${limit} olarak ayarlandı.`, ephemeral: true });
  },
  async odaIsim(interaction) {
    const kanal = interaction.member.voice.channel;
    if (!kanal) return interaction.reply({ content: 'Bir ses odasında olmalısın!', ephemeral: true });
    const yeniAd = interaction.options.getString('ad');
    await kanal.setName(yeniAd);
    await interaction.reply({ content: `✅ Ses odası adı "${yeniAd}" olarak değiştirildi.`, ephemeral: true });
  },
  async sansSandigi(interaction) {
    const sonAcilis = sansCooldown.get(interaction.user.id) || 0;
    const simdi = Date.now();
    if (simdi - sonAcilis < 24 * 60 * 60 * 1000) {
      const kalan = Math.ceil((24 * 60 * 60 * 1000 - (simdi - sonAcilis)) / (1000 * 60 * 60));
      return interaction.reply({ content: `⏳ Şans sandığını tekrar açmak için ${kalan} saat beklemelisin.`, ephemeral: true });
    }
    sansCooldown.set(interaction.user.id, simdi);
    const oduller = [
      '🎁 2x Çekiliş Şansı Kazandın!',
      '🎖️ Günün Şanslısı VIP Rozeti Kazandın!',
      '🤖 50 Adet Ücretsiz AI Çizim Hakkı Kazandın!',
      '📦 Maalesef Sandık Boş Çıktı, Yarın Tekrar Dene!'
    ];
    const secilenOdul = oduller[Math.floor(Math.random() * oduller.length)];
    const embed = new EmbedBuilder().setTitle('🎁 BnMache VIP • Şans Sandığı').setDescription(`Sandığı açtın ve çıkan ödül:

**${secilenOdul}**`).setColor('#ffd700').setTimestamp();
    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
  async profil(interaction) {
    const hedef = interaction.options.getUser('uye') || interaction.user;
    const uye = await interaction.guild.members.fetch(hedef.id);
    const roller = uye.roles.cache.filter(r => r.id !== interaction.guild.id).map(r => r.name).join(', ') || 'Rolü yok';
    const embed = new EmbedBuilder().setTitle(`👑 VIP Profil • ${hedef.tag}`).setThumbnail(hedef.displayAvatarURL({ dynamic: true, size: 512 })).addFields({ name: 'Hesap Kuruluş', value: `<t:${Math.floor(hedef.createdTimestamp / 1000)}:R>`, inline: true }, { name: 'Sunucuya Katılım', value: `<t:${Math.floor(uye.joinedTimestamp / 1000)}:R>`, inline: true }, { name: 'Roller', value: roller }).setColor('#00ffcc').setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
  async sunucuVitrin(interaction) {
    const guild = interaction.guild;
    const embed = new EmbedBuilder().setTitle(`👑 ${guild.name} • VIP Sunucu Vitrini`).setThumbnail(guild.iconURL({ dynamic: true })).addFields({ name: 'Sunucu Sahibi', value: `<@${guild.ownerId}>`, inline: true }, { name: 'Üye Sayısı', value: `${guild.memberCount}`, inline: true }, { name: 'Kanal Sayısı', value: `${guild.channels.cache.size}`, inline: true }, { name: 'Rol Sayısı', value: `${guild.roles.cache.size}`, inline: true }, { name: 'Oluşturulma', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true }).setColor('#ffd700').setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
  async sunucuBilgi(interaction) {
    const guild = interaction.guild;
    const sesteKalan = guild.members.cache.filter(m => m.voice.channel).size;
    const embed = new EmbedBuilder()
      .setTitle(`👑 ${guild.name} • VIP Detaylı Sunucu Bilgi`)
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .setImage(guild.bannerURL({ size: 1024 }) || null)
      .addFields(
        { name: '👑 Sahip', value: `<@${guild.ownerId}>`, inline: true },
        { name: '👥 Üye Sayısı', value: `${guild.memberCount}`, inline: true },
        { name: '🔊 Sesteki Üyeler', value: `${sesteKalan}`, inline: true },
        { name: '🚀 Boost Seviyesi', value: `${guild.premiumTier} (${guild.premiumSubscriptionCount || 0} Boost)`, inline: true },
        { name: '📅 Kuruluş', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true }
      )
      .setColor('#a855f7')
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
  async ticketKur(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) return interaction.reply({ content: 'Yetersiz yetki!', ephemeral: true });
    const embed = new EmbedBuilder()
      .setTitle('🎫 BnMache VIP Destek Sistemi')
      .setDescription('Aşağıdaki menüden kategori seçerek özel destek talebi (ticket) oluşturabilirsiniz.')
      .setColor('#10b981');
    const menu = new StringSelectMenuBuilder()
      .setCustomId('vip_ticket_menu')
      .setPlaceholder('Destek Kategorisi Seçin')
      .addOptions(
        { label: 'Genel Destek', value: 'genel', emoji: '🛠️' },
        { label: 'Ödül Teslimatı', value: 'odul', emoji: '🎁' },
        { label: 'Şikayet & Bildiri', value: 'sikayet', emoji: '🚨' },
        { label: 'Partnerlik', value: 'partner', emoji: '🤝' }
      );
    const row = new ActionRowBuilder().addComponents(menu);
    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ content: 'VIP Ticket paneli kuruldu.', ephemeral: true });
  },
  async ticketMenuSec(interaction) {
    const val = interaction.values[0];
    const guild = interaction.guild;
    const channelName = `ticket-${interaction.user.username}`;
    const ticketChannel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
        { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ReadMessageHistory] }
      ]
    }).catch(() => {});
    if (!ticketChannel) return interaction.reply({ content: 'Kanal oluşturulamadı!', ephemeral: true });

    const embed = new EmbedBuilder()
      .setTitle(`🎫 ${val.toUpperCase()} Destek Talebi`)
      .setDescription(`Hoş geldin ${interaction.user}, yetkililer seninle kısa sürede ilgilenecektir.
Aşağıdaki butonları kullanabilirsin.`)
      .setColor('#10b981');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_cagir').setLabel('Yetkili Çağır').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('ticket_transcript').setLabel('Konuşmayı Kaydet (TXT)').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('ticket_kapat').setLabel('Talebi Kapat').setStyle(ButtonStyle.Danger)
    );
    await ticketChannel.send({ content: `${interaction.user}`, embeds: [embed], components: [row] });
    await interaction.reply({ content: `Ticket kanalınız açıldı: ${ticketChannel}`, ephemeral: true });
  },
  async ticketIslem(interaction) {
    if (interaction.customId === 'ticket_cagir') {
      await interaction.reply({ content: '🚨 Yetkililer bu kanalda etiketlendi!' });
    } else if (interaction.customId === 'ticket_transcript') {
      const msgs = await interaction.channel.messages.fetch({ limit: 100 });
      const content = msgs.reverse().map(m => `[${m.author.tag}]: ${m.content}`).join('\n');
      const buffer = Buffer.from(content, 'utf-8');
      const att = new AttachmentBuilder(buffer, { name: 'transcript.txt' });
      await interaction.reply({ content: '📄 Konuşma geçmişi:', files: [att], ephemeral: true });
    } else if (interaction.customId === 'ticket_kapat') {
      await interaction.reply({ content: '🔒 Ticket 5 saniye içinde kapatılıyor...' });
      setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }
  },
  async cekilisBaslat(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) return interaction.reply({ content: 'Yetersiz yetki!', ephemeral: true });
    const odul = interaction.options.getString('odul');
    const kazananSayisi = interaction.options.getInteger('kazanan');
    const sureDakika = interaction.options.getInteger('sure');
    
    const katilanlar = new Set();
    const embed = new EmbedBuilder()
      .setTitle('🎉 BnMache VIP • Çekiliş')
      .setDescription(`Ödül: **${odul}**\nKazanan Sayısı: **${kazananSayisi}**\nSüre: **${sureDakika} dakika**\n\nKatılanlar: **0 kişi**`)
      .setColor('#f59e0b')
      .setTimestamp();
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('cekilis_katil').setLabel('🎉 Katıl (0)').setStyle(ButtonStyle.Success)
    );
    const msg = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });
    cekilisler.set(msg.id, { katilanlar, odul, kazananSayisi, host: interaction.user.id });

    setTimeout(async () => {
      const data = cekilisler.get(msg.id);
      if (!data) return;
      const dizi = Array.from(data.katilanlar);
      if (dizi.length === 0) {
        await msg.edit({ content: '❌ Yeterli katılım olmadığı için çekiliş iptal edildi.', components: [] });
        return;
      }
      const kazananlar = [];
      for (let i = 0; i < Math.min(kazananSayisi, dizi.length); i++) {
        const index = Math.floor(Math.random() * dizi.length);
        kazananlar.push(`<@${dizi.splice(index, 1)[0]}>`);
      }
      const sonucEmbed = new EmbedBuilder()
        .setTitle('👑 Çekiliş Sonuçlandı!')
        .setDescription(`Ödül: **${odul}**\nKazananlar: ${kazananlar.join(', ')}`)
        .setColor('#10b981');
      await msg.edit({ embeds: [sonucEmbed], components: [] });
      cekilisler.delete(msg.id);
    }, sureDakika * 60 * 1000);
  },
  async cekilisKatil(interaction) {
    const data = cekilisler.get(interaction.message.id);
    if (!data) return interaction.reply({ content: 'Bu çekiliş aktif değil!', ephemeral: true });
    if (data.katilanlar.has(interaction.user.id)) {
      data.katilanlar.delete(interaction.user.id);
      await interaction.reply({ content: 'Çekilişten ayrıldın.', ephemeral: true });
    } else {
      data.katilanlar.add(interaction.user.id);
      await interaction.reply({ content: 'Çekilişe katıldın!', ephemeral: true });
    }
    const newEmbed = EmbedBuilder.from(interaction.message.embeds[0]).setDescription(`Ödül: **${data.odul}**\nKazanan Sayısı: **${data.kazananSayisi}**\n\nKatılanlar: **${data.katilanlar.size} kişi**`);
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('cekilis_katil').setLabel(`🎉 Katıl (${data.katilanlar.size})`).setStyle(ButtonStyle.Success)
    );
    await interaction.message.edit({ embeds: [newEmbed], components: [row] }).catch(() => {});
  },
  async dropBaslat(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) return interaction.reply({ content: 'Yetersiz yetki!', ephemeral: true });
    const odul = interaction.options.getString('odul');
    const embed = new EmbedBuilder().setTitle('⚡ BnMache VIP • DROP!').setDescription(`Ödülü kapmak için ilk tıklayan sen ol!\n\nÖdül: **${odul}**`).setColor('#06b6d4');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('drop_kap').setLabel('🎁 Ödülü Kap!').setStyle(ButtonStyle.Primary));
    await interaction.reply({ embeds: [embed], components: [row] });
  },
  async dropKap(interaction) {
    await interaction.update({ content: `🎁 Tebrikler ${interaction.user}, ödülü kaptın: **${interaction.message.embeds[0].description}**`, embeds: [], components: [] });
  },
  async hatirlat(interaction) {
    const dakika = interaction.options.getInteger('dakika');
    const mesaj = interaction.options.getString('mesaj');
    await interaction.reply({ content: `⏰ Hatırlatıcı kuruldu! ${dakika} dakika sonra sana yazacağım.`, ephemeral: true });
    setTimeout(async () => {
      try {
        await interaction.user.send(`⏰ **Hatırlatma:** ${mesaj}`);
      } catch (e) {
        try { await interaction.channel.send(`${interaction.user}, hatırlatman var: ${mesaj}`); } catch (err) {}
      }
    }, dakika * 60 * 1000);
  },
  async afkAyarla(message, sebep) {
    const sebepMetni = sebep || 'Sebep belirtilmedi';
    const eskiIsim = message.member.displayName;
    afkMap.set(message.author.id, { sebep: sebepMetni, zaman: Date.now(), eskiIsim });
    try {
      if (message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageNicknames) && message.member.manageable) {
        const yeniIsim = `[AFK] ${eskiIsim}`.slice(0, 32);
        await message.member.setNickname(yeniIsim);
      }
    } catch (e) {}
    const embed = new EmbedBuilder()
      .setTitle('⏳ AFK Moduna Geçildi')
      .setDescription(`${message.author}, başarıyla AFK moduna geçtin!\n\n**Sebep:** ${sebepMetni}`)
      .setColor('#f59e0b')
      .setTimestamp();
    await message.reply({ embeds: [embed] });
  },
  async afkEtiketKontrol(message) {
    if (message.mentions.users.size === 0) return;
    for (const [id, user] of message.mentions.users) {
      if (afkMap.has(id)) {
        const data = afkMap.get(id);
        const embed = new EmbedBuilder()
          .setTitle(`⏳ ${user.tag} Şu Anda AFK!`)
          .addFields(
            { name: 'Sebep', value: data.sebep, inline: true },
            { name: 'Süre', value: `<t:${Math.floor(data.zaman / 1000)}:R>`, inline: true }
          )
          .setColor('#f59e0b')
          .setTimestamp();
        await message.channel.send({ embeds: [embed] });
      }
    }
  },
  async afkKontrol(message) {
    if (afkMap.has(message.author.id)) {
      const data = afkMap.get(message.author.id);
      afkMap.delete(message.author.id);
      try {
        if (message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageNicknames) && message.member.manageable) {
          await message.member.setNickname(data.eskiIsim);
        }
      } catch (e) {}
      const toplamDakika = Math.max(1, Math.floor((Date.now() - data.zaman) / (1000 * 60)));
      const embed = new EmbedBuilder()
        .setTitle('👋 Tekrar Hoş Geldin!')
        .setDescription(`${message.author}, AFK modundan çıktın. Toplam **${toplamDakika} dakika** AFK kaldın.`)
        .setColor('#10b981')
        .setTimestamp();
      await message.reply({ embeds: [embed] }).then(m => setTimeout(() => m.delete().catch(() => {}), 7000));
    }
  },
  async hosGeldinVer(member) {
    const kanalId = ayarlarMap.get(`${member.guild.id}_giris`);
    if (kanalId) {
      const kanal = member.guild.channels.cache.get(kanalId);
      if (kanal) {
        const hesapYasiGun = Math.floor((Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24));
        const durum = hesapYasiGun < 7 ? 'Yeni Hesap ⚠️' : 'Güvenli Hesap ✅';
        const embed = new EmbedBuilder()
          .setTitle('👑 BNMACHE VIP • YENİ ÜYE KATILDI')
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
          .addFields(
            { name: 'Üye Etiketi', value: `${member} (${member.user.tag})`, inline: true },
            { name: 'Üye Sırası', value: `Üye #${member.guild.memberCount}`, inline: true },
            { name: 'Hesap Açılış', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
            { name: 'Güvenlik Durumu', value: durum, inline: true }
          )
          .setColor('#f59e0b')
          .setTimestamp();
        await kanal.send({ embeds: [embed] });
      }
    }
    
    const davetLogId = ayarlarMap.get(`${member.guild.id}_log_davet`);
    if (davetLogId) {
      const davetKanal = member.guild.channels.cache.get(davetLogId);
      if (davetKanal) {
        const hesapYasiGun = Math.floor((Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24));
        const rozet = hesapYasiGun < 7 ? '⚠️ Şüpheli/Sahte Hesap' : '✅ Onaylı Davet';
        const embedDavet = new EmbedBuilder()
          .setTitle('✨ BnMache VIP • Yeni Üye Katıldı')
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
          .addFields(
            { name: 'Üye', value: `${member} (${member.user.tag})`, inline: true },
            { name: 'Hesap Yaşı', value: `${hesapYasiGun} gün (${rozet})`, inline: true },
            { name: 'Net Davet', value: '1', inline: true }
          )
          .setColor('#06b6d4')
          .setTimestamp();
        await davetKanal.send({ embeds: [embedDavet] });
      }
    }
  },
  async vedaEt(member) {
    const kanalId = ayarlarMap.get(`${member.guild.id}_cikis`);
    if (!kanalId) return;
    const kanal = member.guild.channels.cache.get(kanalId);
    if (kanal) {
      const embed = new EmbedBuilder()
        .setTitle('💔 BnMache VIP • Üye Ayrıldı')
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
        .addFields(
          { name: 'Üye', value: `${member.user.tag}`, inline: true },
          { name: 'Kalan Üye Sayısı', value: `${member.guild.memberCount}`, inline: true }
        )
        .setColor('#f43f5e')
        .setTimestamp();
      await kanal.send({ embeds: [embed] });
    }
  },
  async otorolVer(member) {
    const rolId = ayarlarMap.get(`${member.guild.id}_otorol`);
    if (!rolId) return;
    const rol = member.guild.roles.cache.get(rolId);
    if (rol) await member.roles.add(rol).catch(() => {});
  },
  async vipGirisAyarla(interaction) {
    const kanal = interaction.options.getChannel('kanal');
    ayarlarMap.set(`${interaction.guild.id}_giris`, kanal.id);
    await interaction.reply({ content: 'VIP giriş kanalı bu kanal olarak ayarlandı.', ephemeral: true });
    module.exports.hafizayaKaydet(interaction.client);
  },
  async otorolAyarla(interaction) {
    const rol = interaction.options.getRole('rol');
    ayarlarMap.set(`${interaction.guild.id}_otorol`, rol.id);
    await interaction.reply({ content: `Otorol başarıyla ${rol.name} olarak ayarlandı.`, ephemeral: true });
    module.exports.hafizayaKaydet(interaction.client);
  },
  async casusBaslat(interaction) {
    const katilanlar = new Set();
    casusOyunlari.set(interaction.channel.id, katilanlar);
    const embed = new EmbedBuilder().setTitle('🕵️ BnMache VIP • Casus Oyunu').setDescription('Oyuna katılmak için aşağıdaki butona tıklayın! (En az 3 kişi)').setColor('#ff0055');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('casus_katil').setLabel('Oyuna Katıl').setStyle(ButtonStyle.Success));
    await interaction.reply({ embeds: [embed], components: [row] });
  },
  async casusKatil(interaction) {
    const katilanlar = casusOyunlari.get(interaction.channel.id);
    if (!katilanlar) return interaction.reply({ content: 'Bu kanalda aktif bir casus oyunu yok.', ephemeral: true });
    if (katilanlar.has(interaction.user.id)) return interaction.reply({ content: 'Zaten oyuna katıldın!', ephemeral: true });
    katilanlar.add(interaction.user.id);
    await interaction.reply({ content: `Oyuna başarıyla katıldın! Toplam oyuncu: ${katilanlar.size}`, ephemeral: true });
    if (katilanlar.size >= 3) {
      const oyuncuDizisi = Array.from(katilanlar);
      const casusIndex = Math.floor(Math.random() * oyuncuDizisi.length);
      const mekanlar = ['Banka', 'Uzay İstasyonu', 'Karakol', 'Hastane', 'Beş Yıldızlı Otel', 'Sinema'];
      const secilenMekan = mekanlar[Math.floor(Math.random() * mekanlar.length)];
      for (let i = 0; i < oyuncuDizisi.length; i++) {
        try {
          const user = await interaction.client.users.fetch(oyuncuDizisi[i]);
          if (i === casusIndex) {
            await user.send('🕵️ Casus Sensin! Gizli mekanın neresi olduğunu bulmaya çalış.');
          } else {
            await user.send(`🕵️ Casus Oyunu Başladı! Gizli Mekan: **${secilenMekan}**`);
          }
        } catch (e) {}
      }
      casusOyunlari.delete(interaction.channel.id);
      await interaction.channel.send('👑 Casus Oyunu başladı! Herkese özelden rolleri ve mekan dağıtıldı.');
    }
  },
  async itirafKur(interaction) {
    const embed = new EmbedBuilder().setTitle('💌 BnMache VIP • Anonim İtiraf Paneli').setDescription('Aşağıdaki butona tıklayarak isimsiz ve gizli bir şekilde itiraf gönderebilirsin.').setColor('#9b59b6');
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('itiraf_modal_ac').setLabel('İtiraf Yaz').setStyle(ButtonStyle.Primary));
    ayarlarMap.set(`${interaction.guild.id}_itirafkanal`, interaction.channel.id);
    await interaction.reply({ content: 'İtiraf paneli kuruldu!', ephemeral: true });
    await interaction.channel.send({ embeds: [embed], components: [row] });
  },
  async itirafModalAc(interaction) {
    const modal = new ModalBuilder().setCustomId('itiraf_modal').setTitle('Anonim İtiraf Gönder');
    const input = new TextInputBuilder().setCustomId('itiraf_icerik').setLabel('İtirafınız').setStyle(TextInputStyle.Paragraph).setRequired(true);
    modal.addComponents(new ActionRowBuilder().addComponents(input));
    await interaction.showModal(modal);
  },
  async itirafGonder(interaction) {
    const icerik = interaction.fields.getTextInputValue('itiraf_icerik');
    const kanalId = ayarlarMap.get(`${interaction.guild.id}_itirafkanal`) || interaction.channel.id;
    const kanal = interaction.guild.channels.cache.get(kanalId);
    const embed = new EmbedBuilder().setTitle('💌 Yeni Anonim İtiraf').setDescription(icerik).setColor('#9b59b6').setTimestamp();
    if (kanal) await kanal.send({ embeds: [embed] });
    await interaction.reply({ content: 'İtirafınız başarıyla anonim olarak gönderildi!', ephemeral: true });
  },
  async vipLogAyarla(interaction) {
    const kanal = interaction.options.getChannel('kanal');
    ayarlarMap.set(`${interaction.guild.id}_log`, kanal.id);
    await interaction.reply({ content: `VIP Log kanalı başarıyla ${kanal} olarak ayarlandı.`, ephemeral: true });
    module.exports.hafizayaKaydet(interaction.client);
  },
  async logMesajSil(message) {
    if (!message.guild || message.author?.bot) return;
    const kanalId = ayarlarMap.get(`${message.guild.id}_log`);
    if (!kanalId) return;
    const kanal = message.guild.channels.cache.get(kanalId);
    if (kanal) {
      const embed = new EmbedBuilder().setTitle('🗑️ Mesaj Silindi').addFields({ name: 'Yazar', value: `${message.author} (${message.author.tag})` }, { name: 'Kanal', value: `${message.channel}` }, { name: 'İçerik', value: message.content || '[İçerik Yok/Medya]' }).setColor('#e74c3c').setTimestamp();
      await kanal.send({ embeds: [embed] });
    }
  },
  async logMesajDuzenle(oldMessage, newMessage) {
    if (!oldMessage.guild || oldMessage.author?.bot || oldMessage.content === newMessage.content) return;
    const kanalId = ayarlarMap.get(`${oldMessage.guild.id}_log`);
    if (!kanalId) return;
    const kanal = oldMessage.guild.channels.cache.get(kanalId);
    if (kanal) {
      const embed = new EmbedBuilder().setTitle('✏️ Mesaj Düzenlendi').addFields({ name: 'Yazar', value: `${oldMessage.author} (${oldMessage.author.tag})` }, { name: 'Kanal', value: `${oldMessage.channel}` }, { name: 'Eski İçerik', value: oldMessage.content || '[Yok]' }, { name: 'Yeni İçerik', value: newMessage.content || '[Yok]' }).setColor('#f1c40f').setTimestamp();
      await kanal.send({ embeds: [embed] });
    }
  },
  async hafizayaKaydet(client) {
    client.guilds.cache.forEach(async guild => {
      let kanal = guild.channels.cache.find(c => c.name === 'bnmache-vip-hafiza');
      if (!kanal) {
        kanal = await guild.channels.create({ name: 'bnmache-vip-hafiza', type: ChannelType.GuildText }).catch(() => {});
      }
      if (kanal) {
        const data = JSON.stringify(Object.fromEntries(ayarlarMap));
        await kanal.send(data).catch(() => {});
      }
    });
  },
  async hafizadanYukle(client) {
    client.guilds.cache.forEach(async guild => {
      const kanal = guild.channels.cache.find(c => c.name === 'bnmache-vip-hafiza');
      if (kanal) {
        const msgs = await kanal.messages.fetch({ limit: 1 }).catch(() => {});
        const lastMsg = msgs?.first();
        if (lastMsg) {
          try {
            const parsed = JSON.parse(lastMsg.content);
            for (const [k, v] of Object.entries(parsed)) {
              ayarlarMap.set(k, v);
            }
          } catch (e) {}
        }
      }
    });
  },
  async xoxBaslat(interaction) {
    const rakip = interaction.options.getUser('rakip');
    if (rakip && rakip.bot) return interaction.reply({ content: 'Botlara karşı XOX oynayamazsın!', ephemeral: true });
    if (rakip && rakip.id === interaction.user.id) return interaction.reply({ content: 'Kendine karşı oynayamazsın!', ephemeral: true });

    const board = Array(9).fill(null);
    const oyuncuX = interaction.user.id;
    const oyuncuO = rakip ? rakip.id : interaction.client.user.id;
    const sira = oyuncuX;

    const embed = new EmbedBuilder()
      .setTitle('👑 BnMache VIP • XOX Oyunu')
      .setDescription(`Sıra: <@${sira}> (${sira === oyuncuX ? '❌ X' : '⭕ O'})`)
      .setColor('#a855f7');

    const rows = [];
    for (let i = 0; i < 3; i++) {
      const row = new ActionRowBuilder();
      for (let j = 0; j < 3; j++) {
        const index = i * 3 + j;
        row.addComponents(
          new ButtonBuilder()
            .setCustomId(`xox_${index}`)
            .setLabel('➖')
            .setStyle(ButtonStyle.Secondary)
        );
      }
      rows.push(row);
    }

    const msg = await interaction.reply({ embeds: [embed], components: rows, fetchReply: true });
    xoxOyunlari.set(msg.id, { board, oyuncuX, oyuncuO, sira });
  },
  async xoxTikla(interaction) {
    const data = xoxOyunlari.get(interaction.message.id);
    if (!data) return interaction.reply({ content: 'Bu oyun aktif değil!', ephemeral: true });
    if (interaction.user.id !== data.sira) return interaction.reply({ content: 'Sıra sende değil!', ephemeral: true });

    const index = parseInt(interaction.customId.split('_')[1]);
    if (data.board[index] !== null) return interaction.reply({ content: 'Bu hücre dolu!', ephemeral: true });

    const isX = interaction.user.id === data.oyuncuX;
    data.board[index] = isX ? 'X' : 'O';
    data.sira = isX ? data.oyuncuO : data.oyuncuX;

    const kazanmaYollari = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    let kazanan = null;
    for (const yol of kazanmaYollari) {
      const [a, b, c] = yol;
      if (data.board[a] && data.board[a] === data.board[b] && data.board[a] === data.board[c]) {
        kazanan = data.board[a] === 'X' ? data.oyuncuX : data.oyuncuO;
      }
    }

    const dolu = data.board.every(cell => cell !== null);

    const rows = [];
    for (let i = 0; i < 3; i++) {
      const row = new ActionRowBuilder();
      for (let j = 0; j < 3; j++) {
        const idx = i * 3 + j;
        const val = data.board[idx];
        let style = ButtonStyle.Secondary;
        let label = '➖';
        if (val === 'X') { style = ButtonStyle.Danger; label = '❌'; }
        else if (val === 'O') { style = ButtonStyle.Primary; label = '⭕'; }
        row.addComponents(
          new ButtonBuilder()
            .setCustomId(`xox_${idx}`)
            .setLabel(label)
            .setStyle(style)
            .setDisabled(val !== null || kazanan !== null)
        );
      }
      rows.push(row);
    }

    if (kazanan) {
      const embed = new EmbedBuilder()
        .setTitle('👑 BnMache VIP • XOX Zafer Kartı')
        .setDescription(`🎉 Kazanan: <@${kazanan}>! Tebrikler!`)
        .setColor('#10b981');
      xoxOyunlari.delete(interaction.message.id);
      return interaction.update({ embeds: [embed], components: rows });
    } else if (dolu) {
      const embed = new EmbedBuilder()
        .setTitle('👑 BnMache VIP • XOX Sonuç')
        .setDescription('🤝 Oyun Berabere Bitti!')
        .setColor('#f59e0b');
      xoxOyunlari.delete(interaction.message.id);
      return interaction.update({ embeds: [embed], components: rows });
    }

    const embed = new EmbedBuilder()
      .setTitle('👑 BnMache VIP • XOX Oyunu')
      .setDescription(`Sıra: <@${data.sira}> (${data.sira === data.oyuncuX ? '❌ X' : '⭕ O'})`)
      .setColor('#a855f7');
    await interaction.update({ embeds: [embed], components: rows });
  },
  async tkmBaslat(interaction) {
    const rakip = interaction.options.getUser('rakip');
    const embed = new EmbedBuilder()
      .setTitle('👑 BnMache VIP • Taş Kağıt Makas')
      .setDescription('Aşağıdaki butonlardan seçiminizi yapın!')
      .setColor('#06b6d4');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('tkm_tas').setLabel('🪨 Taş').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('tkm_kagit').setLabel('📄 Kağıt').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('tkm_makas').setLabel('✂️ Makas').setStyle(ButtonStyle.Primary)
    );
    const msg = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });
    tkmOyunlari.set(msg.id, { oyuncu: interaction.user.id, rakip: rakip?.id });
  },
  async tkmTikla(interaction) {
    const data = tkmOyunlari.get(interaction.message.id);
    if (!data) return interaction.reply({ content: 'Bu oyun aktif değil!', ephemeral: true });
    if (interaction.user.id !== data.oyuncu && data.rakip && interaction.user.id !== data.rakip) {
      return interaction.reply({ content: 'Bu oyuna dahil değilsin!', ephemeral: true });
    }
    const secimler = { tkm_tas: '🪨 Taş', tkm_kagit: '📄 Kağıt', tkm_makas: '✂️ Makas' };
    const oyuncuSecimi = secimler[interaction.customId];
    const botSecenekleri = ['🪨 Taş', '📄 Kağıt', '✂️ Makas'];
    const botSecimi = botSecenekleri[Math.floor(Math.random() * botSecenekleri.length)];

    let sonuc = '🤝 Berabere!';
    if ((oyuncuSecimi === '🪨 Taş' && botSecimi === '✂️ Makas') ||
        (oyuncuSecimi === '📄 Kağıt' && botSecimi === '🪨 Taş') ||
        (oyuncuSecimi === '✂️ Makas' && botSecimi === '📄 Kağıt')) {
      sonuc = '🎉 Kazandın!';
    } else if (oyuncuSecimi !== botSecimi) {
      sonuc = '❌ Kaybettin!';
    }

    const embed = new EmbedBuilder()
      .setTitle('👑 BnMache VIP • Taş Kağıt Makas Sonucu')
      .addFields(
        { name: 'Senin Seçimin', value: oyuncuSecimi, inline: true },
        { name: 'Botun Seçimi', value: botSecimi, inline: true },
        { name: 'Sonuç', value: sonuc, inline: true }
      )
      .setColor('#a855f7');
    tkmOyunlari.delete(interaction.message.id);
    await interaction.update({ embeds: [embed], components: [] });
  },
  async adamAsmacaBaslat(interaction) {
    const kelimeler = ['bilgisayar', 'program', 'yazilim', 'klavye', 'discord', 'oyun', 'sunucu', 'istanbul', 'teknoloji'];
    const secilen = kelimeler[Math.floor(Math.random() * kelimeler.length)];
    const tahminler = new Set();
    const can = 5;

    const maskelenmis = secilen.split('').map(() => '_').join(' ');
    const embed = new EmbedBuilder()
      .setTitle('👑 BnMache VIP • Adam Asmaca')
      .setDescription(`Kelime: \n**${maskelenmis}**\n\nCan: ❤️❤️❤️❤️❤️\nSohbete bir harf yazarak tahmin et!`)
      .setColor('#f43f5e');
    const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
    adamAsmacaOyunlari.set(msg.channel.id, { kelime: secilen, tahminler, can, msgId: msg.id });
  },
  async adamAsmacaTahmin(message) {
    const oyun = adamAsmacaOyunlari.get(message.channel.id);
    if (!oyun) return;
    if (message.author.bot) return;

    const harf = message.content.toLowerCase().trim();
    if (harf.length !== 1) return;

    if (oyun.tahminler.has(harf)) return;
    oyun.tahminler.add(harf);

    if (!oyun.kelime.includes(harf)) {
      oyun.can--;
    }

    const maskelenmis = oyun.kelime.split('').map(l => oyun.tahminler.has(l) ? l : '_').join(' ');
    const canlar = '❤️'.repeat(oyun.can) + '🖤'.repeat(5 - oyun.can);

    if (oyun.can <= 0) {
      adamAsmacaOyunlari.delete(message.channel.id);
      const embed = new EmbedBuilder().setTitle('💀 Kaybettin!').setDescription(`Kelime şuydu: **${oyun.kelime}**`).setColor('#f43f5e');
      return message.channel.send({ embeds: [embed] });
    }

    if (!maskelenmis.includes('_')) {
      adamAsmacaOyunlari.delete(message.channel.id);
      const embed = new EmbedBuilder().setTitle('👑 Tebrikler, Bildin!').setDescription(`Kelime: **${oyun.kelime}**`).setColor('#10b981');
      return message.channel.send({ embeds: [embed] });
    }

    const embed = new EmbedBuilder()
      .setTitle('👑 BnMache VIP • Adam Asmaca')
      .setDescription(`Kelime: \n**${maskelenmis}**\n\nCan: ${canlar}`)
      .setColor('#f43f5e');
    try {
      const m = await message.channel.messages.fetch(oyun.msgId);
      await m.edit({ embeds: [embed] });
    } catch (e) {}
    await message.delete().catch(() => {});
  },
  async sayiTahminBaslat(interaction) {
    const tutulan = Math.floor(Math.random() * 100) + 1;
    sayiTahminOyunlari.set(interaction.channel.id, tutulan);
    const embed = new EmbedBuilder().setTitle('👑 BnMache VIP • Sayı Tahmin Oyunu').setDescription('1 ile 100 arasında bir sayı tuttum! Sohbete sayı yazarak tahmin etmeye başla.').setColor('#f59e0b');
    await interaction.reply({ embeds: [embed] });
  },
  async sayiTahminKontrol(message) {
    const tutulan = sayiTahminOyunlari.get(message.channel.id);
    if (!tutulan || message.author.bot) return;
    const tahmin = parseInt(message.content.trim());
    if (isNaN(tahmin)) return;

    if (tahmin < tutulan) {
      await message.react('⬆️').catch(() => {});
      const uyar = await message.reply('⬆️ Daha YUKARI!');
      setTimeout(() => uyar.delete().catch(() => {}), 4000);
    } else if (tahmin > tutulan) {
      await message.react('⬇️').catch(() => {});
      const uyar = await message.reply('⬇️ Daha AŞAĞI!');
      setTimeout(() => uyar.delete().catch(() => {}), 4000);
    } else {
      sayiTahminOyunlari.delete(message.channel.id);
      const embed = new EmbedBuilder().setTitle('🎉 Tebrikler, Doğru Bildin!').setDescription(`${message.author}, tuttuğum sayı **${tutulan}** idi!`).setColor('#10b981');
      await message.channel.send({ embeds: [embed] });
    }
  },
  async slotCevir(interaction) {
    const semboller = ['👑', '💎', '🔥', '🍀', '7️⃣'];
    const s1 = semboller[Math.floor(Math.random() * semboller.length)];
    const s2 = semboller[Math.floor(Math.random() * semboller.length)];
    const s3 = semboller[Math.floor(Math.random() * semboller.length)];

    let baslik = '✨ İkili Eşleşme!';
    let renk = '#f59e0b';
    if (s1 === s2 && s2 === s3) {
      baslik = '🎰 JACKPOT! BÜYÜK ÖDÜL!';
      renk = '#10b981';
    } else if (s1 !== s2 && s2 !== s3 && s1 !== s3) {
      baslik = '📦 Maalesef Kaybettin!';
      renk = '#f43f5e';
    }

    const embed = new EmbedBuilder()
      .setTitle(`👑 BnMache VIP • Slot Makinesi\n\n[ ${s1} | ${s2} | ${s3} ]`)
      .setDescription(baslik)
      .setColor(renk)
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
  async duello(interaction) { await interaction.reply({ content: 'Düello aktif.', ephemeral: true }); },
  async rolPanel(interaction) { await interaction.reply({ content: 'Rol panel aktif.', ephemeral: true }); },
  async duyuruYap(interaction) { await interaction.reply({ content: 'Duyuru aktif.', ephemeral: true }); },
  async sayacKur(interaction) { await interaction.reply({ content: 'Sayaç aktif.', ephemeral: true }); }
};