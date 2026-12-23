FICHES.push(
{
  cat: "Linux", titre: "IP fixe sur Debian",
  tags: ["ip", "statique", "interfaces", "debian", "réseau"],
  texte: "Fichier /etc/network/interfaces. Nom de la carte : ip a (ens33, enp0s3, eth0…).",
  code: [
`sudo nano /etc/network/interfaces`,
`auto ens33
iface ens33 inet static
    address 192.168.10.20/24
    gateway 192.168.10.254
    dns-nameservers 192.168.10.1`,
`sudo systemctl restart networking
ip a`]
},
{
  cat: "Linux", titre: "Utilisateurs et groupes",
  tags: ["useradd", "adduser", "groupe", "sudo", "utilisateur"],
  texte: "adduser = interactif (crée le home). usermod -aG : le -a est vital, sans lui l'utilisateur sort de ses autres groupes.",
  code: [
`sudo adduser jdupont
sudo groupadd compta
sudo usermod -aG compta jdupont
sudo usermod -aG sudo jdupont
id jdupont
sudo passwd jdupont
sudo deluser jdupont`]
},
{
  cat: "Linux", titre: "Droits spéciaux : SUID, SGID, Sticky bit",
  tags: ["suid", "sgid", "sticky", "droits", "chmod"],
  texte: "SUID (4) = exécuté avec les droits du propriétaire · SGID (2) sur dossier = fichiers créés héritent du groupe · Sticky (1) = seul le propriétaire supprime ses fichiers (/tmp).",
  code: [
`sudo chmod 2770 /srv/compta
sudo chmod +t /srv/partage
sudo chmod u+s /usr/local/bin/outil
ls -ld /srv/compta`]
},
{
  cat: "Linux", titre: "Samba (partage vers Windows)",
  tags: ["samba", "smb", "partage", "smb.conf", "windows"],
  texte: "Config : /etc/samba/smb.conf. L'utilisateur doit exister sous Linux ET dans Samba (smbpasswd -a). Accès Windows : \\\\IP\\compta",
  code: [
`sudo apt install samba
sudo nano /etc/samba/smb.conf`,
`[compta]
   path = /srv/compta
   valid users = @compta
   read only = no
   create mask = 0660
   directory mask = 0770`,
`sudo smbpasswd -a jdupont
testparm
sudo systemctl restart smbd`]
},
{
  cat: "Linux", titre: "NFS (partage Linux ↔ Linux)",
  tags: ["nfs", "exports", "montage", "partage"],
  texte: "Serveur : /etc/exports. Client : mount. fstab pour un montage permanent.",
  code: [
`sudo apt install nfs-kernel-server
echo "/srv/nfs 192.168.10.0/24(rw,sync,no_subtree_check)" | sudo tee -a /etc/exports
sudo exportfs -ra
sudo exportfs -v`,
`sudo apt install nfs-common
sudo mount 192.168.10.20:/srv/nfs /mnt/nfs
echo "192.168.10.20:/srv/nfs /mnt/nfs nfs defaults 0 0" | sudo tee -a /etc/fstab`]
},
{
  cat: "Linux", titre: "Serveur LAMP (Apache, MariaDB, PHP)",
  tags: ["apache", "lamp", "mariadb", "php", "web", "virtualhost"],
  texte: "Site par défaut : /var/www/html. VirtualHost : /etc/apache2/sites-available/. Logs : /var/log/apache2/error.log.",
  code: [
`sudo apt install apache2 mariadb-server php libapache2-mod-php php-mysql
sudo mysql_secure_installation
sudo a2ensite monsite.conf
sudo a2enmod rewrite ssl
sudo apachectl configtest
sudo systemctl reload apache2`,
`sudo mysql -u root -p
CREATE DATABASE glpi;
CREATE USER 'glpi'@'localhost' IDENTIFIED BY '<mdp>';
GRANT ALL PRIVILEGES ON glpi.* TO 'glpi'@'localhost';
FLUSH PRIVILEGES;`]
},
{
  cat: "Linux", titre: "Nginx",
  tags: ["nginx", "web", "reverse proxy"],
  texte: "Sites : /etc/nginx/sites-available/ + lien dans sites-enabled. Toujours tester avant de recharger.",
  code: [
`sudo apt install nginx
sudo ln -s /etc/nginx/sites-available/monsite /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx`]
},
{
  cat: "Linux", titre: "SSH : clés et durcissement",
  tags: ["ssh", "clé", "sshd_config", "root", "sécurité"],
  texte: "Clé générée côté CLIENT, copiée sur le serveur. Ne désactiver le mot de passe qu'APRÈS avoir testé la clé.",
  code: [
`ssh-keygen -t ed25519
ssh-copy-id wallace@192.168.10.20
ssh wallace@192.168.10.20`,
`sudo nano /etc/ssh/sshd_config
# PermitRootLogin no
# PasswordAuthentication no
# Port 2222
sudo sshd -t
sudo systemctl restart ssh`]
},
{
  cat: "Linux", titre: "Pare-feu UFW + Fail2ban",
  tags: ["ufw", "pare-feu", "fail2ban", "sécurité", "durcissement"],
  texte: "Autoriser SSH AVANT d'activer UFW, sinon tu te coupes l'accès.",
  code: [
`sudo apt install ufw fail2ban
sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 80,443/tcp
sudo ufw enable
sudo ufw status verbose
sudo fail2ban-client status sshd`]
},
{
  cat: "Linux", titre: "Cron (tâches planifiées)",
  tags: ["cron", "crontab", "planifier", "automatiser"],
  texte: "Ordre des 5 champs : minute heure jour-du-mois mois jour-de-semaine. Ex : 0 23 * * * = tous les jours à 23 h.",
  code: [
`crontab -e`,
`0 23 * * * /usr/local/bin/sauvegarde.sh >> /var/log/sauvegarde.log 2>&1
*/15 * * * * /usr/local/bin/surveillance.sh
0 2 * * 1 /usr/local/bin/hebdo.sh`,
`crontab -l
grep CRON /var/log/syslog`]
},
{
  cat: "Linux", titre: "Sauvegarde : rsync et tar",
  tags: ["rsync", "tar", "sauvegarde", "archive", "restauration"],
  texte: "rsync = synchronisation incrémentale (/ final = le contenu). tar czf = créer, tar xzf = extraire.",
  code: [
`rsync -avz --delete /srv/data/ wallace@192.168.10.30:/backup/data/
tar czf /backup/www_$(date +%F).tar.gz /var/www
tar tzf /backup/www_2027-02-01.tar.gz
tar xzf /backup/www_2027-02-01.tar.gz -C /restauration`,
`mysqldump -u root -p glpi > /backup/glpi_$(date +%F).sql
mysql -u root -p glpi < /backup/glpi_2027-02-01.sql`]
},
{
  cat: "Linux", titre: "Serveur DHCP Linux (isc-dhcp-server)",
  tags: ["dhcp", "linux", "isc", "dhcpd.conf"],
  texte: "Config : /etc/dhcp/dhcpd.conf. Interface d'écoute : /etc/default/isc-dhcp-server (INTERFACESv4).",
  code: [
`sudo apt install isc-dhcp-server
sudo nano /etc/dhcp/dhcpd.conf`,
`subnet 192.168.10.0 netmask 255.255.255.0 {
  range 192.168.10.100 192.168.10.200;
  option routers 192.168.10.254;
  option domain-name-servers 192.168.10.1;
}`,
`sudo systemctl restart isc-dhcp-server
journalctl -u isc-dhcp-server -n 30`]
},
{
  cat: "Linux", titre: "Logs et processus",
  tags: ["logs", "journalctl", "ps", "top", "processus", "kill"],
  texte: "Auth/SSH : /var/log/auth.log. Système : /var/log/syslog. -f = suivre en direct.",
  code: [
`sudo tail -f /var/log/syslog
sudo grep "Failed password" /var/log/auth.log
journalctl -p err -b
top
ps aux | grep apache
sudo kill -9 <PID>
free -h
uptime`]
},
{
  cat: "Linux", titre: "Script Bash : squelette",
  tags: ["bash", "script", "if", "boucle", "variable"],
  texte: "chmod +x script.sh puis ./script.sh. $1 = 1er argument, $? = code retour (0 = OK).",
  code: [
`#!/bin/bash
SEUIL=80
USAGE=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
if [ "$USAGE" -gt "$SEUIL" ]; then
  echo "$(date) ALERTE disque à $USAGE%" >> /var/log/alerte.log
fi
for SVC in apache2 ssh; do
  systemctl is-active --quiet $SVC || echo "$SVC arrêté"
done`]
}
);
