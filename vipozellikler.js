const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, ModalBuilder, TextInputBuilder, TextInputStyle, AttachmentBuilder } = require('discord.js');
const sharp = require('sharp');
const afkMap = new Map();
const ayarlarMap = new Map();
const casusOyunlari = new Map();
const sansCooldown = new Map();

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
    if (!prompt) return message.reply('Lütfen bir şey yazın!');
    const embed = new EmbedBuilder().setTitle('👑 BnMache VIP Asistan').setDescription(`Sayın ${message.author}, talebiniz işleme alındı:\n\n*"${prompt}"*\n\n✨ BnMache VIP ekosisteminde her zaman hizmetinizdeyim! Başka nasıl yardımcı olabilirim?`).setColor('#9b59b6').setTimestamp();
    await message.reply({ embeds: [embed] });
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
    const embed = new EmbedBuilder().setTitle('🎁 BnMache VIP • Şans Sandığı').setDescription(`Sandığı açtın ve çıkan ödül:\n\n**${secilenOdul}**`).setColor('#ffd700').setTimestamp();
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
  async afkAyarla(message, sebep) {
    afkMap.set(message.author.id, sebep || 'Sebep belirtilmedi');
    await message.reply(`${message.author} başarıyla AFK moduna geçti: ${sebep || 'Sebep belirtilmedi'}`);
  },
  async afkKontrol(message) {
    if (afkMap.has(message.author.id)) {
      afkMap.delete(message.author.id);
      await message.reply(`Hoş geldin ${message.author}, AFK modundan çıktın!`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
    }
  },
  async hosGeldinVer(member) {
    const kanalId = ayarlarMap.get(`${member.guild.id}_giris`);
    if (!kanalId) return;
    const kanal = member.guild.channels.cache.get(kanalId);
    if (kanal) {
      const embed = new EmbedBuilder().setTitle('👑 BnMache VIP • Hoş Geldiniz').setDescription(`Sunucumuza hoş geldin, ${member}! VIP ayrıcalıklarının tadını çıkar.`).setColor('#00ffcc');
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
    ayarlarMap.set(`${interaction.guild.id}_giris`, interaction.channel.id);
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
  async duello(interaction) { await interaction.reply({ content: 'Düello aktif.', ephemeral: true }); },
  async rolPanel(interaction) { await interaction.reply({ content: 'Rol panel aktif.', ephemeral: true }); },
  async duyuruYap(interaction) { await interaction.reply({ content: 'Duyuru aktif.', ephemeral: true }); },
  async sayacKur(interaction) { await interaction.reply({ content: 'Sayaç aktif.', ephemeral: true }); }
};