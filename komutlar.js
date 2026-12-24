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
  new SlashCommandBuilder().setName('otorol-ayarla').setDescription('Otomatik verilecek rolü ayarlar').addRoleOption(o => o.setName('rol').setDescription('Verilecek rol').setRequired(true))
].map(c => c.toJSON());