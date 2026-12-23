// Fiches de la boîte à outils. Pour en ajouter une : copier un bloc { ... }, et le modifier.
const FICHES = [
{
  cat: "Réseau", titre: "Diagnostic réseau Windows de base",
  tags: ["ip", "ping", "dns", "passerelle", "panne"],
  texte: "Ordre logique : ma config IP → ma passerelle → une IP Internet → un nom DNS.",
  code: [
`ipconfig /all
ping <IP_passerelle>
ping 8.8.8.8
nslookup google.fr
tracert 8.8.8.8`,
`ipconfig /release
ipconfig /renew
ipconfig /flushdns`]
},
{
  cat: "Réseau", titre: "Diagnostic réseau Linux de base",
  tags: ["ip", "ping", "dns", "debian", "panne"],
  texte: "Équivalents Linux. Fichier DNS : /etc/resolv.conf. Config Debian : /etc/network/interfaces.",
  code: [
`ip a
ip r
ping -c 4 <IP_passerelle>
cat /etc/resolv.conf
ss -tulpn`,
`sudo systemctl restart networking`]
},
{
  cat: "Windows / AD", titre: "Compte AD verrouillé ou désactivé",
  tags: ["ad", "utilisateur", "mot de passe", "verrouillé", "panne"],
  texte: "Un utilisateur ne peut plus se connecter : vérifier verrouillage, activation, expiration du mot de passe.",
  code: [
`Get-ADUser <login> -Properties LockedOut,Enabled,PasswordExpired
Unlock-ADAccount <login>
Enable-ADAccount <login>
Set-ADAccountPassword <login> -Reset -NewPassword (Read-Host -AsSecureString "Nouveau mdp")
Set-ADUser <login> -ChangePasswordAtLogon $true`]
},
{
  cat: "Windows / AD", titre: "Santé d'un contrôleur de domaine",
  tags: ["ad", "dns", "dcdiag", "réplication"],
  texte: "dcdiag = santé globale du DC ; repadmin = réplication entre DC.",
  code: [
`dcdiag /v
dcdiag /test:dns
repadmin /replsummary
nltest /dsgetdc:<domaine>`]
},
{
  cat: "Windows / AD", titre: "GPO qui ne s'applique pas",
  tags: ["gpo", "stratégie", "panne"],
  texte: "Forcer la mise à jour puis voir quelles GPO sont réellement appliquées.",
  code: [
`gpupdate /force
gpresult /r
gpresult /h C:\\rapport_gpo.html`]
},
{
  cat: "Services", titre: "Service Linux arrêté (Apache, Samba, SSH…)",
  tags: ["linux", "service", "apache", "samba", "ssh", "panne"],
  texte: "Voir l'état, lire l'erreur, redémarrer, activer au démarrage.",
  code: [
`systemctl status <service>
journalctl -u <service> -n 50
sudo systemctl restart <service>
sudo systemctl enable <service>`,
`apachectl configtest
testparm`]
},
{
  cat: "Services", titre: "Service Windows (DNS, DHCP…)",
  tags: ["windows", "service", "dns", "dhcp", "panne"],
  texte: "Équivalent PowerShell de services.msc.",
  code: [
`Get-Service DNS, DHCPServer
Restart-Service DNS
Set-Service DHCPServer -StartupType Automatic
Get-EventLog -LogName System -Newest 20 -EntryType Error`]
},
{
  cat: "Linux", titre: "Droits et propriétaires",
  tags: ["chmod", "chown", "droits", "permission denied"],
  texte: "r=4, w=2, x=1. Ordre : propriétaire / groupe / autres.",
  code: [
`ls -l
chmod 750 <fichier>
chown <user>:<groupe> <fichier>
setfacl -m u:<user>:rwx <dossier>
getfacl <dossier>`]
},
{
  cat: "Linux", titre: "Disque plein",
  tags: ["disque", "espace", "df", "panne"],
  texte: "Trouver la partition pleine puis le dossier qui prend la place.",
  code: [
`df -h
sudo du -sh /var/* | sort -h
sudo journalctl --vacuum-size=200M`]
},
{
  cat: "Cybersécurité", titre: "Isoler un poste compromis (confinement)",
  tags: ["incident", "confinement", "ransomware", "isolation"],
  texte: "Ordre : cellule de crise → isoler → évaluer → prévenir (ANSSI/CNIL 72 h) → forensique → restaurer → documenter → renforcer.",
  code: [
`Disable-NetAdapter -Name "Ethernet" -Confirm:$false
Disable-ADAccount <login_compromis>
Get-NetTCPConnection -State Established
Get-FileHash <fichier> -Algorithm SHA256`]
},
{
  cat: "Cybersécurité", titre: "Bloquer un serveur C&C",
  tags: ["c&c", "pare-feu", "dns", "blocage"],
  texte: "Blocage multi-niveaux : pare-feu sortant + DNS trou noir.",
  code: [
`New-NetFirewallRule -DisplayName "Block C2" -Direction Outbound -RemoteAddress <IP> -Action Block
Add-DnsServerPrimaryZone -Name "<domaine_malveillant>" -ZoneFile "<domaine_malveillant>.dns"`]
},
{
  cat: "Réseau", titre: "Cisco : VLAN et port trunk",
  tags: ["cisco", "vlan", "trunk", "switch"],
  texte: "Créer un VLAN, mettre un port en accès, un port en trunk, vérifier.",
  code: [
`enable
conf t
vlan 10
 name ADMIN
interface fa0/1
 switchport mode access
 switchport access vlan 10
interface gi0/1
 switchport mode trunk
end
show vlan brief
show interfaces trunk
copy run start`]
}
];
