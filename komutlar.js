const { SlashCommandBuilder } = require('discord.js');
module.exports = [
  new SlashCommandBuilder().setName('yardim').setDescription('Yardım menüsünü gösterir'),
  new SlashCommandBuilder().setName('duello').setDescription('Bir kullanıcıyla düello atın').addUserOption(o => o.setName('rakip').setDescription('Düello rakibi').setRequired(true)),
  new SlashCommandBuilder().setName('duyuru-yap').setDescription('Sunucuda duyuru yapar'),
  new SlashCommandBuilder().setName('rol-panel').setDescription('Rol seçme paneli kurar'),
  new SlashCommandBuilder().setName('sayac-kur').setDescription('Üye sayaç kanalı kurar'),
  new SlashCommandBuilder().setName('temizle').setDescription('Mesajları temizler'),
  new SlashCommandBuilder().setName('kilit').setDescription('Kanalı kilitler'),
  new SlashCommandBuilder().setName('kilit-ac').setDescription('Kanal kilidini açar'),
  new SlashCommandBuilder().setName('vip-giris-ayarla').setDescription('VIP hoş geldin kanalını ayarlar'),
  new SlashCommandBuilder().setName('otorol-ayarla').setDescription('Otomatik verilecek rolü ayarlar').addRoleOption(o => o.setName('rol').setDescription('Verilecek rol').setRequired(true)),
  new SlashCommandBuilder().setName('casus-baslat').setDescription('Casus (Spyfall) oyunu başlatır'),
  new SlashCommandBuilder().setName('itiraf-kur').setDescription('Anonim itiraf paneli kurar'),
  new SlashCommandBuilder().setName('vip-log-ayarla').setDescription('Silinen ve düzenlenen mesajlar için log kanalını ayarlar').addChannelOption(o => o.setName('kanal').setDescription('Log kanalı').setRequired(true)),
  new SlashCommandBuilder().setName('oda-kilitle').setDescription('Özel ses odanızı kilitleer/açar'),
  new SlashCommandBuilder().setName('oda-ac').setDescription('Özel ses odanızın kilidini açar'),
  new SlashCommandBuilder().setName('oda-limit').setDescription('Ses odası kişi limitini ayarlar').addIntegerOption(o => o.setName('sayi').setDescription('Kişi limiti (0-99)').setRequired(true)),
  new SlashCommandBuilder().setName('oda-isim').setDescription('Ses odası adını değiştirir').addStringOption(o => o.setName('ad').setDescription('Yeni oda adı').setRequired(true)),
  new SlashCommandBuilder().setName('sans-sandigi').setDescription('24 saatte bir VIP şans sandığı açarsınız'),
  new SlashCommandBuilder().setName('profil').setDescription('Kullanıcının VIP profil kartını gösterir').addUserOption(o => o.setName('uye').setDescription('İncelenecek üye').setRequired(false)),
  new SlashCommandBuilder().setName('sunucu-vitrin').setDescription('Gelişmiş sunucu bilgi kartını gösterir')
].map(c => c.toJSON());