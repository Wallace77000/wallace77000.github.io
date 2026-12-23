FICHES.push(
{
  cat: "Réseau", titre: "Masques et sous-réseaux : tableau de référence",
  tags: ["cidr", "masque", "sous-réseau", "ipv4", "calcul"],
  texte: "/24 = 255.255.255.0 → 254 hôtes\n/25 = .128 → 126 hôtes\n/26 = .192 → 62 hôtes\n/27 = .224 → 30 hôtes\n/28 = .240 → 14 hôtes\n/30 = .252 → 2 hôtes (lien routeur-routeur)\nHôtes = 2^(bits hôte) − 2. Wildcard OSPF/ACL = 255.255.255.255 − masque.",
  code: []
},
{
  cat: "Réseau", titre: "Ports à connaître",
  tags: ["ports", "tcp", "udp", "services"],
  texte: "20/21 FTP · 22 SSH · 23 Telnet · 25 SMTP · 53 DNS · 67/68 DHCP · 80 HTTP · 123 NTP · 161/162 SNMP · 389 LDAP · 443 HTTPS · 445 SMB · 514 Syslog · 636 LDAPS · 3389 RDP · 8530 WSUS · 51820 WireGuard",
  code: []
},
{
  cat: "Supervision", titre: "SNMP sur Linux (pour Centreon / PRTG)",
  tags: ["snmp", "centreon", "prtg", "supervision", "snmpd"],
  texte: "Fichier : /etc/snmp/snmpd.conf. Remplacer l'écoute 127.0.0.1 par udp:161 et définir la communauté.",
  code: [
`sudo apt install snmpd snmp
sudo nano /etc/snmp/snmpd.conf`,
`agentaddress udp:161
rocommunity <communaute> 192.168.10.0/24`,
`sudo systemctl restart snmpd
snmpwalk -v2c -c <communaute> 127.0.0.1 system`]
},
{
  cat: "Supervision", titre: "SNMP sur Windows",
  tags: ["snmp", "windows", "supervision"],
  texte: "Puis services.msc → Service SNMP → onglet Sécurité : communauté + IP du serveur de supervision.",
  code: [
`Add-WindowsCapability -Online -Name "SNMP.Client~~~~0.0.1.0"
Get-Service SNMP`]
},
{
  cat: "Supervision", titre: "Syslog : centraliser les logs (rsyslog)",
  tags: ["syslog", "rsyslog", "logs", "centralisation", "514"],
  texte: "Serveur : activer la réception UDP 514. Client : @ = UDP, @@ = TCP.",
  code: [
`# SERVEUR : /etc/rsyslog.conf (décommenter)
module(load="imudp")
input(type="imudp" port="514")`,
`# CLIENT : /etc/rsyslog.conf (à la fin)
*.* @192.168.10.40:514`,
`sudo systemctl restart rsyslog
logger "test syslog"`]
},
{
  cat: "Supervision", titre: "NTP (synchronisation de l'heure)",
  tags: ["ntp", "heure", "w32tm", "chrony", "kerberos"],
  texte: "Kerberos (AD) refuse les connexions si décalage > 5 min. Le PDC émulateur est la source d'heure du domaine.",
  code: [
`w32tm /query /status
w32tm /config /manualpeerlist:"pool.ntp.org" /syncfromflags:manual /reliable:yes /update
w32tm /resync`,
`timedatectl
sudo apt install chrony
chronyc sources`]
},
{
  cat: "Outils", titre: "GLPI : installation (résumé)",
  tags: ["glpi", "ticket", "inventaire", "helpdesk", "lamp"],
  texte: "Prérequis : LAMP + base glpi (voir fiche LAMP). Après install : supprimer install/install.php et changer les mdp glpi, tech, normal, post-only.",
  code: [
`cd /tmp
wget https://github.com/glpi-project/glpi/releases/download/10.0.18/glpi-10.0.18.tgz
sudo tar xzf glpi-10.0.18.tgz -C /var/www/
sudo chown -R www-data:www-data /var/www/glpi
sudo apt install php-{curl,gd,intl,ldap,mbstring,xml,zip,bz2,bcmath}
sudo systemctl reload apache2`]
},
{
  cat: "Outils", titre: "PowerShell : squelette de script",
  tags: ["powershell", "script", "boucle", "if", "fonction"],
  texte: "Si le script est bloqué : Set-ExecutionPolicy RemoteSigned -Scope CurrentUser. Get-Help <commande> -Examples pour l'aide.",
  code: [
`param([int]$Seuil = 80)
$disque = Get-PSDrive C
$pct = [math]::Round($disque.Used / ($disque.Used + $disque.Free) * 100)
if ($pct -gt $Seuil) {
  Write-Host "ALERTE : C: à $pct %" -ForegroundColor Red
} else {
  Write-Host "OK : C: à $pct %" -ForegroundColor Green
}
foreach ($svc in "DNS","DHCPServer") {
  (Get-Service $svc).Status
}`]
},
{
  cat: "Outils", titre: "Tâche planifiée Windows",
  tags: ["tâche planifiée", "schtasks", "automatiser", "script"],
  texte: "Équivalent Windows de cron.",
  code: [
`$action  = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-File C:\\Scripts\\sauvegarde.ps1"
$trigger = New-ScheduledTaskTrigger -Daily -At 23:00
Register-ScheduledTask -TaskName "Sauvegarde" -Action $action -Trigger $trigger -User "SYSTEM"`]
},
{
  cat: "Outils", titre: "Sauvegarde : règles à citer",
  tags: ["3-2-1", "rpo", "rto", "sauvegarde", "pca", "pra"],
  texte: "3-2-1 : 3 copies, 2 supports différents, 1 hors site (+1 hors ligne, +0 erreur au test).\nRPO = perte de données max acceptable (fréquence de sauvegarde).\nRTO = durée d'interruption max (vitesse de restauration).\nComplète / incrémentale (depuis la dernière sauvegarde) / différentielle (depuis la dernière complète).\nUne sauvegarde non testée = pas de sauvegarde.",
  code: []
}
);
