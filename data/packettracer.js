FICHES.push(
{
  cat: "Packet Tracer", titre: "Câbles : lequel choisir ?",
  tags: ["câble", "droit", "croisé", "console", "série", "cuivre"],
  texte: "Droit (Copper Straight-Through) : PC↔switch, switch↔routeur.\nCroisé (Copper Cross-Over) : équipements de même type (PC↔PC, switch↔switch, routeur↔routeur, PC↔routeur).\nConsole (bleu clair) : port RS232 du PC → port Console de l'équipement (Desktop → Terminal).\nSérie (Serial DCE/DTE) : routeur↔routeur en WAN. Le côté DCE (horloge) a besoin de clock rate.\nPastille rouge = lien down · orange = en cours (STP) · verte = OK.",
  code: []
},
{
  cat: "Packet Tracer", titre: "Ajouter un module (port série, fibre…)",
  tags: ["module", "hwic", "nm", "série", "physical", "alimentation"],
  texte: "1. Clic sur le routeur → onglet Physical.\n2. ÉTEINDRE : clic sur l'interrupteur (le voyant devient noir).\n3. Glisser le module (ex. HWIC-2T = 2 ports série) dans un emplacement vide.\n4. RALLUMER l'interrupteur.\nSans extinction, Packet Tracer refuse le module.",
  code: []
},
{
  cat: "Packet Tracer", titre: "Liaison série entre deux routeurs",
  tags: ["série", "serial", "clock rate", "dce", "wan"],
  texte: "clock rate uniquement côté DCE (show controllers s0/0/0 pour savoir). /30 = 2 IP utilisables, parfait pour un lien point à point.",
  code: [
`conf t
interface s0/0/0
 ip address 10.0.0.1 255.255.255.252
 clock rate 64000
 no shutdown
end
show controllers s0/0/0
show ip interface brief`]
},
{
  cat: "Packet Tracer", titre: "Configurer l'IP d'un PC (onglet Desktop)",
  tags: ["pc", "ip", "desktop", "dhcp", "ip configuration"],
  texte: "Clic sur le PC → Desktop → IP Configuration → Static (IP, masque, passerelle, DNS) ou DHCP.\nPour tester : Desktop → Command Prompt → ping, ipconfig /all, tracert.\nSi DHCP renvoie 169.254.x.x : pas de serveur DHCP joignable (VLAN, helper-address, pool).",
  code: [
`ipconfig /all
ping 192.168.10.254
tracert 192.168.20.10
ipconfig /renew`]
},
{
  cat: "Packet Tracer", titre: "Serveur Packet Tracer : DHCP, DNS, HTTP",
  tags: ["serveur", "services", "dhcp", "dns", "http", "server-pt"],
  texte: "Clic sur le Server-PT → onglet Services.\nDHCP : renseigner Default Gateway, DNS Server, Start IP, Subnet Mask, Max Users → bouton Save (ou Add pour un 2e pool) → Service On.\nDNS : Name + Type A Record + Address → Add → Service On.\nHTTP : On, pages modifiables (index.html).\nPenser à donner une IP FIXE au serveur (Desktop → IP Configuration) avant tout.",
  code: []
},
{
  cat: "Packet Tracer", titre: "Mode Simulation (voir les paquets)",
  tags: ["simulation", "paquet", "pdu", "filtres", "osi"],
  texte: "En bas à droite : bascule Realtime ↔ Simulation.\nEdit Filters : ne garder que ICMP, DHCP, DNS… pour y voir clair.\nEnveloppe fermée (Add Simple PDU) : clic source puis destination = ping rapide.\nCapture/Forward : avance pas à pas. Clic sur une enveloppe = détail des couches OSI (très utile pour expliquer à l'oral).",
  code: []
},
{
  cat: "Packet Tracer", titre: "Téléphonie IP (CME) : Call Manager sur routeur",
  tags: ["toip", "voip", "telephony-service", "ephone", "call manager", "cme"],
  texte: "Routeur 2811 conseillé. L'IP de ip source-address = l'IP du routeur côté VLAN voix. Les téléphones IP doivent être ALIMENTÉS (onglet Physical → adaptateur secteur).",
  code: [
`conf t
telephony-service
 max-ephones 3
 max-dn 3
 ip source-address 172.16.5.1 port 2000
 auto assign 1 to 3
exit
ephone-dn 1
 number 5001
ephone-dn 2
 number 5002
ephone-dn 3
 number 5003
end`]
},
{
  cat: "Packet Tracer", titre: "Téléphonie IP : DHCP option 150 + VLAN voix",
  tags: ["toip", "option 150", "voice vlan", "dhcp", "tftp"],
  texte: "⭐ option 150 = l'IP du CALL MANAGER (pas du serveur DHCP). Sans elle, aucun numéro ne s'affiche.\nVLAN voix : 2 VLAN sur 1 port (téléphone en voix, PC branché derrière en données).",
  code: [
`conf t
ip dhcp excluded-address 172.16.5.1
ip dhcp pool VOIX
 network 172.16.5.0 255.255.255.0
 default-router 172.16.5.1
 option 150 ip 172.16.5.1
end`,
`conf t
interface fa0/1
 switchport mode access
 switchport access vlan 10
 switchport voice vlan 5
end`]
},
{
  cat: "Packet Tracer", titre: "Routeur sans fil (WRT300N / Home Router)",
  tags: ["wifi", "sans fil", "wrt300n", "ssid", "wpa2", "laptop"],
  texte: "Clic → GUI : Setup (IP LAN + DHCP), Wireless → Basic (SSID), Wireless Security (WPA2 Personal + phrase).\nLaptop : Physical → éteindre → retirer la carte filaire → glisser WPC300N → rallumer. Puis Desktop → PC Wireless → Connect → saisir la clé.",
  code: []
},
{
  cat: "Packet Tracer", titre: "Pannes typiques Packet Tracer",
  tags: ["panne", "dépannage", "erreur", "ping échoue"],
  texte: "Ping échoue entre VLAN → trunk manquant, sous-interface sans encapsulation, mauvaise passerelle sur le PC.\nLien rouge → no shutdown oublié (routeur : interfaces éteintes par défaut) ou mauvais câble.\n1er ping « Request timed out » puis OK → normal (résolution ARP).\nTéléphone sans numéro → option 150, alimentation, voice vlan, auto assign.\nConfig perdue → copy run start oublié. Sauvegarder aussi le fichier .pkt !",
  code: [
`show ip interface brief
show vlan brief
show interfaces trunk
show running-config | section interface
show ip route`]
}
);
