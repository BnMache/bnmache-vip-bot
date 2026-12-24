const { Client, GatewayIntentBits, REST, Routes } = require('discord.js');
const express = require('express');
const http = require('http');
const vip = require('./vipozellikler');
const komutlar = require('./komutlar');

const app = express();
app.get('/', (req, res) => res.send('BnMache VIP 7/24 Aktif!'));
app.listen(10000);

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildVoiceStates] });

client.once('ready', async () => {
  console.log(`Giriş yapıldı: ${client.user.tag}`);
  client.user.setActivity('👑 BnMache VIP • Özel Sürüm');
  const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
  try {
    await rest.put(Routes.applicationCommands(client.user.id), { body: komutlar });
  } catch (e) { console.error(e); }
  
  await vip.hafizadanYukle(client);
  
  setInterval(() => {
    if (process.env.RENDER_EXTERNAL_URL) {
      http.get(process.env.RENDER_EXTERNAL_URL).on('error', () => {});
    }
  }, 4 * 60 * 1000);
});

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  await vip.kraliyetSelam(message);
  await vip.akilliCeza(message);
  await vip.afkKontrol(message);
  if (message.content.startsWith('!çiz')) {
    await vip.ciz(message, message.content.slice(5).trim());
  } else if (message.content.startsWith('!mache')) {
    await vip.macheSohbet(message, message.content.slice(6).trim());
  } else if (message.content.startsWith('!afk')) {
    await vip.afkAyarla(message, message.content.slice(4).trim());
  }
});

client.on('messageDelete', async message => {
  await vip.logMesajSil(message);
});

client.on('messageUpdate', async (oldMessage, newMessage) => {
  await vip.logMesajDuzenle(oldMessage, newMessage);
});

client.on('guildMemberAdd', async member => {
  await vip.hosGeldinVer(member);
  await vip.otorolVer(member);
});

client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === 'duello') await vip.duello(interaction);
    if (interaction.commandName === 'rol-panel') await vip.rolPanel(interaction);
    if (interaction.commandName === 'duyuru-yap') await vip.duyuruYap(interaction);
    if (interaction.commandName === 'sayac-kur') await vip.sayacKur(interaction);
    if (interaction.commandName === 'vip-giris-ayarla') await vip.vipGirisAyarla(interaction);
    if (interaction.commandName === 'otorol-ayarla') await vip.otorolAyarla(interaction);
    if (interaction.commandName === 'casus-baslat') await vip.casusBaslat(interaction);
    if (interaction.commandName === 'itiraf-kur') await vip.itirafKur(interaction);
    if (interaction.commandName === 'vip-log-ayarla') await vip.vipLogAyarla(interaction);
    if (interaction.commandName === 'oda-kilitle') await vip.odaKilitle(interaction);
    if (interaction.commandName === 'oda-ac') await vip.odaAc(interaction);
    if (interaction.commandName === 'oda-limit') await vip.odaLimit(interaction);
    if (interaction.commandName === 'oda-isim') await vip.odaIsim(interaction);
    if (interaction.commandName === 'sans-sandigi') await vip.sansSandigi(interaction);
    if (interaction.commandName === 'profil') await vip.profil(interaction);
    if (interaction.commandName === 'sunucu-vitrin') await vip.sunucuVitrin(interaction);
  } else if (interaction.isButton()) {
    if (interaction.customId === 'casus_katil') await vip.casusKatil(interaction);
    if (interaction.customId === 'itiraf_modal_ac') await vip.itirafModalAc(interaction);
  } else if (interaction.isModalSubmit()) {
    if (interaction.customId === 'itiraf_modal') await vip.itirafGonder(interaction);
  }
});

client.login(process.env.TOKEN);