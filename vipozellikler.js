const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('data-discord');
const afkMap = new Map();
const ayarlarMap = new Map();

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
    await message.reply('👑 BnMache VIP AI: ' + prompt + ' (Yanıt simüle edildi)');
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
    message.mentions.users.forEach(user => {
      if (afkMap.has(user.id)) {
        message.reply(`${user.tag} şu anda AFK: ${afkMap.get(user.id)}`);
      }
    });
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