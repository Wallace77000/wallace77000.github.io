FICHES.push(
{
  cat: "Dépannage", titre: "Méthode : panne réseau (du bas vers le haut)",
  tags: ["méthode", "panne", "osi", "diagnostic", "réseau"],
  texte: "1. Câble / carte activée ? 2. IP correcte (pas 169.254 = APIPA = pas de DHCP) ? 3. Ping passerelle ? 4. Ping IP Internet (8.8.8.8) ? 5. Ping nom (google.fr) ? → Si 4 OK mais 5 KO = DNS.",
  code: []
},
{
  cat: "Dépannage", titre: "Diagnostic réseau Windows de base",
  tags: ["ip", "ping", "dns", "passerelle", "panne"],
  texte: "Ordre logique : ma config IP → ma passerelle → une IP Internet → un nom DNS.",
  code: [
`ipconfig /all
ping <IP_passerelle>
ping 8.8.8.8
nslookup google.fr
tracert 8.8.8.8
Test-NetConnection <IP> -Port 445`,
`ipconfig /release
ipconfig /renew
ipconfig /flushdns`]
},
{
  cat: "Dépannage", titre: "Diagnostic réseau Linux de base",
  tags: ["ip", "ping", "dns", "debian", "panne"],
  texte: "Fichier DNS : /etc/resolv.conf. Config Debian : /etc/network/interfaces.",
  code: [
`ip a
ip r
ping -c 4 <IP_passerelle>
cat /etc/resolv.conf
ss -tulpn
traceroute 8.8.8.8`,
`sudo systemctl restart networking`]
},
{
  cat: "Dépannage", titre: "Compte AD verrouillé ou désactivé",
  tags: ["ad", "utilisateur", "mot de passe", "verrouillé", "panne"],
  texte: "Un utilisateur ne peut plus se connecter : vérifier verrouillage, activation, expiration du mot de passe.",
  code: [
`Get-ADUser <login> -Properties LockedOut,Enabled,PasswordExpired
Search-ADAccount -LockedOut
Unlock-ADAccount <login>
Enable-ADAccount <login>
Set-ADAccountPassword <login> -Reset -NewPassword (Read-Host -AsSecureString "Nouveau mdp")
Set-ADUser <login> -ChangePasswordAtLogon $true`]
},
{
  cat: "Dépannage", titre: "Santé d'un contrôleur de domaine",
  tags: ["ad", "dns", "dcdiag", "réplication"],
  texte: "dcdiag = santé globale du DC ; repadmin = réplication entre DC.",
  code: [
`dcdiag /v
dcdiag /test:dns
repadmin /replsummary
nltest /dsgetdc:<domaine>`]
},
{
  cat: "Dépannage", titre: "GPO qui ne s'applique pas",
  tags: ["gpo", "stratégie", "panne"],
  texte: "Vérifier : GPO liée à la BONNE OU ? Utilisateur/PC bien dans cette OU ? Paramètre utilisateur vs ordinateur ? Filtrage de sécurité ?",
  code: [
`gpupdate /force
gpresult /r
gpresult /h C:\\rapport_gpo.html`]
},
{
  cat: "Dépannage", titre: "Service Linux arrêté (Apache, Samba, SSH…)",
  tags: ["linux", "service", "apache", "samba", "ssh", "panne"],
  texte: "Voir l'état, lire l'erreur, redémarrer, activer au démarrage.",
  code: [
`systemctl status <service>
journalctl -u <service> -n 50
sudo systemctl restart <service>
sudo systemctl enable <service>`,
`apachectl configtest
testparm
sudo nginx -t`]
},
{
  cat: "Dépannage", titre: "Service Windows (DNS, DHCP…)",
  tags: ["windows", "service", "dns", "dhcp", "panne"],
  texte: "Équivalent PowerShell de services.msc.",
  code: [
`Get-Service DNS, DHCPServer
Restart-Service DNS
Set-Service DHCPServer -StartupType Automatic
Get-WinEvent -LogName System -MaxEvents 20 | Where-Object LevelDisplayName -eq "Erreur"`]
},
{
  cat: "Dépannage", titre: "Permission refusée (Linux)",
  tags: ["chmod", "chown", "droits", "permission denied", "acl"],
  texte: "r=4, w=2, x=1. Ordre : propriétaire / groupe / autres. Pour entrer dans un dossier il faut x.",
  code: [
`ls -l
chmod 750 <fichier>
chown <user>:<groupe> <fichier>
setfacl -m u:<user>:rwx <dossier>
getfacl <dossier>`]
},
{
  cat: "Dépannage", titre: "Disque plein",
  tags: ["disque", "espace", "df", "panne"],
  texte: "Trouver la partition pleine puis le dossier qui prend la place.",
  code: [
`df -h
sudo du -sh /var/* | sort -h
sudo journalctl --vacuum-size=200M`,
`Get-PSDrive -PSProvider FileSystem
cleanmgr`]
}
);
