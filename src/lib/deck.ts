export type NodeId =
  | "lipo"
  | "adapter"
  | "switch"
  | "fuse"
  | "buck"
  | "buck2"
  | "pi"
  | "cooler"
  | "hub"
  | "display"
  | "ssd"
  | "keyboard"
  | "esp32"
  | "xt60panel"
  | "sd"
  | "charger"
  | "bag";

export type WireKind = "pos11" | "gnd" | "v5" | "usb" | "hdmi" | "fan" | "optional";

export type WireGauge = "18 AWG" | "22 AWG" | "EC5" | "XT60" | "USB-C" | "USB-A" | "HDMI" | "JST" | "PCIe";

export type NodeStatus = "required" | "optional" | "deferred";

export type DeckNode = {
  id: NodeId;
  name: string;
  short: string;
  kicker: string;
  status: NodeStatus;
  zone: "power" | "compute" | "io" | "charge";
  voltage?: string;
  current?: string;
  connector?: string;
  price?: number;
  summary: string;
  wiring: string[];
  warnings: string[];
  notes: string[];
};

export type DeckWire = {
  id: string;
  from: NodeId;
  to: NodeId;
  kind: WireKind;
  gauge: WireGauge;
  label: string;
  detail: string;
  optional?: boolean;
};

export type BomItem = {
  id: string;
  node?: NodeId;
  name: string;
  price: number;
  category: "enclosure" | "compute" | "power" | "io" | "wiring" | "hardware" | "optional";
  spec: string;
  note: string;
};

export const RUNTIME = "Estimated 3-4.5 h, to be confirmed by bench testing.";

export const NODES: Record<NodeId, DeckNode> = {
  lipo: {
    id: "lipo",
    name: "Venom VEN15187 LiPo",
    short: "3S LiPo",
    kicker: "Energy store",
    status: "required",
    zone: "power",
    voltage: "11.1 V nom · 12.6 V full · ~9.9 V cutoff",
    current: "10 500 mAh · 50C · ~116 Wh",
    connector: "EC5 (battery side)",
    price: 170,
    summary:
      "Three-cell lithium polymer pack that feeds the entire deck. Lives in the left zone of the Pelican 1500, inside a fireproof LiPo bag. Never charge it through the buck converter.",
    wiring: [
      "Positive (red, 18 AWG) leaves the pack through the EC5 → XT60 adapter, then the panel switch, then the fuse. After the fuse it splits three ways: buck 1, buck 2 and the hub.",
      "Negative (black, 18 AWG) is unswitched. It runs from the pack to both buck VIN− terminals and the hub ground.",
      "Balance lead is only used on the iMAX B6 charger — do not tap it for power.",
    ],
    warnings: [
      "LiPo fire risk. Store and charge in the Zeee fireproof bag. Never leave a charging pack unattended.",
      "Do not pinch, puncture, or tightly strap the pack against the Pi cooler.",
      "If the pack swells, puffs, or exceeds ~60 °C, retire it.",
    ],
    notes: [
      `Runtime math: 11.1 V × 10.5 Ah = 116.5 Wh. With 80% usable capacity and ~90% buck efficiency, about 84 Wh reaches the parts. The load is 19-29 W. ${RUNTIME}`,
      "Charge by opening the case and connecting the iMAX B6 to the pack directly. Version 1 has no in-case charging path.",
    ],
  },
  adapter: {
    id: "adapter",
    name: "EC5 to XT60 adapter",
    short: "EC5 → XT60",
    kicker: "Battery interface",
    status: "required",
    zone: "power",
    connector: "EC5 female (to pack) · XT60 male (to harness)",
    price: 11,
    summary:
      "The Venom pack ships with EC5. The rest of the power system is XT60. This pigtail is the only adapter in the high-current path — keep it short and strain-relieved.",
    wiring: [
      "EC5 female mates to the battery. XT60 male feeds the switched positive and the unswitched ground harness.",
      "Treat this as a service disconnect: unplug here before any soldering, fuse change, or charger work.",
    ],
    warnings: [
      "XT60 and EC5 are polarized but easy to force if you rush. Confirm red-to-red before mating.",
      "Do not hide this joint under foam without a service loop — you will need to unplug it every charge.",
    ],
    notes: ["Buy a 2-pack. Keep the spare in the case lid pocket."],
  },
  switch: {
    id: "switch",
    name: "Panel-mount SPST toggle",
    short: "Master switch",
    kicker: "Exterior on/off",
    status: "required",
    zone: "power",
    voltage: "Switches 11.1 V positive only",
    current: "30 A rated · ~2-3 A typical",
    connector: "2-pin screw or solder lugs",
    price: 11,
    summary:
      "Waterproof marine SPST with boot cover, mounted through the Pelican wall. It is the master power switch. It interrupts the positive 11.1 V line only — ground stays continuous.",
    wiring: [
      "18 AWG red in from the XT60 adapter.",
      "18 AWG red out to the inline fuse holder.",
      "Do not switch the ground. Switching ground leaves the pack positive live inside the case.",
    ],
    warnings: [
      "Drill the panel hole in Fusion 360 before you cut the case. Use the boot cover and a thin bead of silicone on the inside nut.",
      "Switch must be OFF before mating the XT60.",
    ],
    notes: ["Joinfworld 12 V DC 30 A waterproof toggle, 4-pack. Use one, keep a spare."],
  },
  fuse: {
    id: "fuse",
    name: "Inline ATC fuse",
    short: "5–7.5 A fuse",
    kicker: "Short protection",
    status: "required",
    zone: "power",
    voltage: "On 11.1 V positive, after the switch",
    current: "5 A spare · 7.5 A primary",
    connector: "ATC / ATO blade · inline holder",
    price: 20,
    summary:
      "The only over-current device on the battery side. It sits after the switch and before the three-way split to buck 1, buck 2 and the hub. Without it, a short on the 11.1 V side can dump 50C from the pack.",
    wiring: [
      "18 AWG red from switch output → fuse holder input.",
      "18 AWG red from fuse holder output → three-way split: buck 1 VIN+, buck 2 VIN+ and the hub barrel jack.",
      "Heat-shrink both crimps. Mount the holder where you can change the blade without unpacking the Pi.",
    ],
    warnings: [
      "Never bypass a blown fuse with foil or a higher rating. Find the short first.",
      "Size: 29 W at a 9.9 V pack, after buck losses, is about 3.3 A. That is under 5 A. 7.5 A is the working fuse; 5 A is the spare.",
    ],
    notes: ["Holder and blades are separate line items on the sheet. Buy ATC, not mini, so gloved hands can change it."],
  },
  buck: {
    id: "buck",
    name: "DROK buck 1 (Pi)",
    short: "Buck 1 · Pi",
    kicker: "12 V → 5 V",
    status: "required",
    zone: "power",
    voltage: "IN 9–36 V · OUT 5.1 V set",
    current: "5 A max · 25 W ceiling",
    connector: "Screw terminals · USB-A (do not assume 5 V)",
    price: 25,
    summary:
      "Step-down converter that turns the 3S pack into a steady 5.1 V rail for the Pi and its NVMe SSD. Nothing else is on this rail. Input must stay above ~9 V, which a healthy 3S pack does.",
    wiring: [
      "VIN+ ← fused 18 AWG red. VIN− ← unswitched 18 AWG black from the pack.",
      "VOUT+ (5.1 V) goes to the Pi USB-C pigtail only.",
      "VOUT− goes to the pigtail ground.",
      "Set the output with a multimeter on the screw terminals BEFORE the Pi is connected. Target 5.10–5.15 V.",
    ],
    warnings: [
      "CRITICAL: the listing is a ‘fast charge’ USB module. QC/FCP ports can jump to 9 V or 12 V and will kill a Pi 5. Do not use the USB-A jack until you have measured it at 5.0–5.2 V under load with no data lines tied. Prefer a USB-C pigtail on the screw terminals.",
      "Do not connect the Pi while adjusting the pot. A slip to 8 V is a dead board.",
      "The Pi 5 and SSD draw about 10-15 W. That fits well inside the 25 W ceiling, because the screen and hub have their own power.",
    ],
    notes: [
      "Mount in the right-hand electronics zone with standoffs and airflow. The module will run warm at 3 A.",
      "If the pack sags under 9 V the buck will drop out — that is your low-battery behaviour in v1. No low-voltage cutoff is fitted yet.",
    ],
  },
  buck2: {
    id: "buck2",
    name: "DROK buck 2 (screen)",
    short: "Buck 2 · screen",
    kicker: "12 V → 5 V",
    status: "required",
    zone: "power",
    voltage: "IN 9–36 V · OUT 5.1 V set",
    current: "5 A max · 25 W ceiling",
    connector: "Screw terminals · USB-A (do not assume 5 V)",
    price: 25,
    summary:
      "Same DROK model as buck 1. It powers the CrowVi screen on its own rail, so the screen cannot pull down the Pi's 5.1 V.",
    wiring: [
      "VIN+ ← fused 18 AWG red from the split. VIN− ← unswitched 18 AWG black from the pack.",
      "VOUT (5.1 V) → USB-C lead → CrowVi USB-C power port.",
      "Set the output with a multimeter BEFORE the screen is connected. Target 5.10–5.15 V.",
    ],
    warnings: [
      "Same fast-charge USB jack as buck 1. Do not use it. Wire the USB-C lead from the screw terminals.",
    ],
    notes: ["Mounts beside buck 1 in the right zone."],
  },
  pi: {
    id: "pi",
    name: "Raspberry Pi 5 8 GB",
    short: "Pi 5",
    kicker: "Compute",
    status: "required",
    zone: "compute",
    voltage: "5.1 V via USB-C",
    current: "3 A typical without PD · 5 A if PD ever added",
    connector: "USB-C power · 2× micro-HDMI · USB 3 · USB 2 · J16 fan",
    price: 250,
    summary:
      "The main computer. 8 GB lets offline maps, Wikipedia and guides run at once. It boots from the 500 GB NVMe SSD. The microSD is a backup boot card only.",
    wiring: [
      "Power: USB-C from the buck 1 5.1 V pigtail. Do not feed 5 V into the 40-pin header unless you accept bypassing USB-C protection.",
      "Video: micro-HDMI port 0 (the one nearest the USB-C power jack) → CrowVi mini-HDMI.",
      "Data: one USB 3 port → UGREEN hub upstream.",
      "Storage: NVMe HAT on the PCIe ribbon connector. The SSD is not on USB.",
      "Cooling: Active Cooler on the J16 4-pin fan connector. No extra wiring.",
    ],
    warnings: [
      "Active cooler is non-negotiable in a sealed Pelican. A bare Pi 5 will throttle and then thermal-limit in minutes.",
      "Center zone of the case, with clearance on both sides for the intake/exhaust path you will place in Fusion 360.",
      "M2.5 standoffs only. The board holes are not M3.",
    ],
    notes: [
      "First boot with the case open and a fan thermometer on the SoC. If the cooler cannot hold <80 °C at load, enlarge the vents before you close the lid.",
      "Software plan: offline Wikipedia, maps and first-aid/survival PDFs.",
    ],
  },
  cooler: {
    id: "cooler",
    name: "Pi 5 Active Cooler",
    short: "Active cooler",
    kicker: "Required thermal",
    status: "required",
    zone: "compute",
    connector: "J16 4-pin JST-SH on the Pi",
    price: 7,
    summary:
      "Official Raspberry Pi Active Cooler. Heatsink plus PWM fan. Required — not optional — because the Pelican 1500 is a sealed box.",
    wiring: [
      "Press onto the Pi 5 metal can. Plug the fan into J16. No 18 AWG, no extra power tap.",
    ],
    warnings: [
      "Leave vertical clearance in the 3D-printed Pi tray so the fan can exhaust. Do not bury the cooler in foam.",
      "Case still needs a dedicated intake and exhaust. Place both in the Fusion 360 layout before printing brackets.",
    ],
    notes: ["Buy the official part. Generic 40 mm fans do not hit the same contact on the Pi 5 metal lid."],
  },
  hub: {
    id: "hub",
    name: "UGREEN 7-port powered hub",
    short: "USB hub",
    kicker: "I/O expander",
    status: "required",
    zone: "io",
    voltage: "Battery 11.1–12.6 V into the barrel jack",
    connector: "Barrel jack power · upstream to Pi USB 3 · 5× USB-A + 2× USB-C down",
    price: 50,
    summary:
      "The Pi 5 runs out of ports fast. The hub adds data ports for the screen touch, the K400 dongle and the ESP32-S3. It runs on battery power, not on the Pi.",
    wiring: [
      "Barrel jack ← fused battery voltage (11.1–12.6 V) from the three-way split. The stock adapter is believed to be 12 V 2 A. Confirm the adapter label before wiring.",
      "Upstream cable: hub → Pi USB 3.",
      "Data ports (3× USB-A): screen touch USB, K400 dongle, ESP32-S3.",
    ],
    warnings: [
      "If you power the hub from the Pi, you have not built a powered hub. Stability issues will show up as touch and USB dropouts.",
      "A powered hub can backfeed 5 V into the Pi through the upstream cable. If the Pi reboots oddly, use a power-blocking USB cable.",
      "Keep the hub in the right zone near the fuse split so the battery run stays short.",
    ],
    notes: [
      "Only 3 USB-A ports carry data. The other 2 USB-A and 2 USB-C ports are charge-only.",
    ],
  },
  display: {
    id: "display",
    name: "CrowVi VF156T 15.6\" touch",
    short: "15.6\" display",
    kicker: "Lid panel",
    status: "required",
    zone: "io",
    voltage: "USB-C PD 5-20 V · fed 5.1 V from buck 2",
    connector: "Mini-HDMI in · USB for touch · USB-C for power",
    price: 130,
    summary:
      "1920x1080 IPS touch panel, 360 x 230 x 10 mm, 1020 g. Mounts in the Pelican 1500 lid. Video over mini-HDMI, ten-point touch and panel power over separate USB-C lines.",
    wiring: [
      "Video: Pi 5 micro-HDMI 0 -> panel mini-HDMI. Route through the lid hinge with a service loop.",
      "Touch: panel USB touch port -> a hub data port.",
      "Power: panel USB-C power port -> buck 2 (5.1 V). The screen has its own buck so it cannot sag the Pi rail.",
    ],
    warnings: [
      "The one-cable USB-C setup in the marketing does not apply. The Pi 5 USB-C port is power input only with no DisplayPort alt mode, so three cables cross the hinge.",
      "Hinge fatigue will kill a taut cable bundle. Leave slack, strain-relieve both ends, and route at the hinge axis so the loom twists rather than stretches.",
      "1020 g in the lid loads the hinge on every open. Spread the bracket across the lid face instead of four small points.",
      "300 nit is dim for direct sun. Plan a printed hood; it is not optional for a field device.",
    ],
    notes: [
      "Active area 344 x 193 mm inside a 360 x 230 mm frame. The 435 x 292.6 mm lid opening leaves roughly 37 mm of margin each side.",
      "Pelican dimensions the lid with five moulded bosses. Check them against the panel bracket before drilling anything.",
    ],
  },
  ssd: {
    id: "ssd",
    name: "SanDisk Optimus 5100 500 GB + Pimoroni NVMe Base",
    short: "NVMe storage",
    kicker: "Boot + all user data",
    status: "required",
    zone: "compute",
    connector: "M.2 2280 NVMe on the Pi 5 PCIe lane",
    price: 176,
    summary:
      "Internal NVMe SSD on a Pimoroni NVMe Base (NVMe HAT). It holds the OS and the offline payload: Kiwix Wikipedia, maps and survival guides. The deck boots from it. The microSD is a backup boot card only.",
    wiring: [
      "HAT seats on the Pi 5 PCIe FFC connector. No power harness of its own.",
      "Enable PCIe in config.txt. Third-party 2280 boards are not HAT+ compliant and will not auto-configure.",
    ],
    warnings: [
      "The Optimus 5100 is M.2 2280. The official Raspberry Pi M.2 HAT+ only takes 2230 or 2242, so it will not fit. The Pimoroni NVMe Base takes 2280.",
      "Check whether your HAT mounts above or below the Pi. Below is better here: it keeps the Active Cooler exhaust clear.",
    ],
    notes: [
      "Chosen on price. The Pi 5 PCIe link is Gen2 x1, roughly 450-500 MB/s, so it cannot use the drive's PCIe 4.0 speed.",
      "500 GB is sized against the real payload: Wikipedia with images is about 110 GB, BC map data about 20 GB, references a few GB.",
      "Internal beats an external USB SSD for ruggedness: no cable to shake loose and no separate box rattling in the case.",
    ],
  },
  keyboard: {
    id: "keyboard",
    name: "Logitech K400 Plus",
    short: "K400 Plus",
    kicker: "Keys + trackpad",
    status: "required",
    zone: "io",
    connector: "2.4 GHz USB-A dongle",
    price: 45,
    summary:
      "Wireless keyboard with a built-in trackpad. No separate mouse. The keyboard body parks in the base of the case when the lid closes; only the tiny dongle stays plugged into the hub.",
    wiring: [
      "Dongle → a hub data port (USB-A). That is the only wire. The keyboard itself is AA-powered and has no tether.",
    ],
    warnings: [
      "Do not lose the dongle. Tape a labelled spare slot in the lid or buy a unifying spare.",
      "Confirm the K400 still fits beside the three interior zones when the lid shuts — the board is ~14\" wide.",
    ],
    notes: ["Sits in the base when closed. Design the foam/tray in Fusion 360 around that footprint before printing."],
  },
  esp32: {
    id: "esp32",
    name: "ESP32-S3 Dev Board (Freenove)",
    short: "ESP32-S3",
    kicker: "Wi-Fi sensing",
    status: "required",
    zone: "io",
    connector: "USB only",
    price: 25,
    summary:
      "For Wi-Fi sensing experiments. It is a USB device on the hub. USB gives it power and a serial link to the Pi, so there is no GPIO or extra power tap.",
    wiring: ["USB from a hub data port. Nothing else."],
    warnings: [],
    notes: [],
  },
  xt60panel: {
    id: "xt60panel",
    name: "XT60 panel mount",
    short: "XT60 bulkhead",
    kicker: "Deferred charging port",
    status: "deferred",
    zone: "charge",
    connector: "XT60E-F panel socket",
    price: 13,
    summary:
      "Deferred until external charging proves necessary. Would mount in the case wall with a rubber grommet so the pack can be charged without opening the lid. Not in the v1 circuit.",
    wiring: [
      "Not connected in v1. Future path: a switched or fused tap on the pack side of the master switch, never on the 5 V rail.",
    ],
    warnings: [
      "Do not parallel a charger and the Pi on the same pack without a proper charge/load topology. That is why this is deferred.",
    ],
    notes: ["v1 charging remains: open case → unplug EC5 adapter → iMAX B6 on the pack → LiPo bag."],
  },
  sd: {
    id: "sd",
    name: "32 GB SanDisk High Endurance microSD",
    short: "Backup card",
    kicker: "Backup boot",
    status: "required",
    zone: "compute",
    connector: "Pi 5 microSD slot",
    price: 42,
    summary:
      "Backup boot card only. The OS runs from the NVMe SSD. If the SSD fails, this card can still boot the Pi.",
    wiring: ["No harness. It only goes in the slot when you need it."],
    warnings: [
      "The Pi 5 tries the SD card before NVMe by default. Leave the slot empty, or change BOOT_ORDER, so it boots from the SSD.",
    ],
    notes: ["Clone the NVMe the night before the 21 April 2027 demo."],
  },
  charger: {
    id: "charger",
    name: "iMAX B6 balance charger",
    short: "iMAX B6",
    kicker: "Charge only",
    status: "required",
    zone: "charge",
    voltage: "3S balance charge · never via the buck",
    price: 0,
    summary:
      "Already in the laser-cutter room. The only approved charger. Balance-charges the 3S pack outside the case.",
    wiring: [
      "Disconnect the EC5 adapter from the deck first.",
      "Pack main lead + balance lead into the B6. Charge in the LiPo bag, on a non-flammable surface, attended.",
    ],
    warnings: [
      "Never charge through the XT60 harness while the Pi is connected.",
      "Never charge unattended or inside a closed Pelican.",
    ],
    notes: ["Price on the sheet is $0 because the school already has it."],
  },
  bag: {
    id: "bag",
    name: "LiPo safe bag",
    short: "Safe bag",
    kicker: "Fire containment",
    status: "required",
    zone: "charge",
    price: 13,
    summary:
      "Zeee fireproof bag. The pack lives in it inside the left zone, and it comes out with the pack for every charge.",
    wiring: ["No electrical connection. Mechanical only."],
    warnings: ["Not optional. A Pelican will not contain a LiPo fire — it will hold the heat in."],
    notes: ["Velcro the bag to the left-zone tray so the pack cannot slide into the Pi."],
  },
};

export const WIRES: DeckWire[] = [
  {
    id: "w-ec5",
    from: "lipo",
    to: "adapter",
    kind: "pos11",
    gauge: "EC5",
    label: "EC5 +",
    detail: "Battery EC5 positive into the adapter pigtail.",
  },
  {
    id: "w-xt60",
    from: "adapter",
    to: "switch",
    kind: "pos11",
    gauge: "XT60",
    label: "XT60 +  18 AWG",
    detail: "Adapter XT60 male to the panel switch. 18 AWG red.",
  },
  {
    id: "w-sw-fuse",
    from: "switch",
    to: "fuse",
    kind: "pos11",
    gauge: "18 AWG",
    label: "18 AWG red",
    detail: "Switched 11.1 V positive to the ATC holder.",
  },
  {
    id: "w-fuse-buck",
    from: "fuse",
    to: "buck",
    kind: "pos11",
    gauge: "18 AWG",
    label: "VIN+",
    detail: "Fused 11.1 V into buck 1 VIN+.",
  },
  {
    id: "w-fuse-buck2",
    from: "fuse",
    to: "buck2",
    kind: "pos11",
    gauge: "18 AWG",
    label: "VIN+",
    detail: "Fused 11.1 V into buck 2 VIN+.",
  },
  {
    id: "w-fuse-hub",
    from: "fuse",
    to: "hub",
    kind: "pos11",
    gauge: "18 AWG",
    label: "11.1–12.6 V hub PWR",
    detail: "Fused battery voltage to the hub barrel jack. The hub adapter is believed to be 12 V 2 A. Confirm the adapter label.",
  },
  {
    id: "w-gnd-pack",
    from: "lipo",
    to: "buck",
    kind: "gnd",
    gauge: "18 AWG",
    label: "18 AWG black  unswitched",
    detail: "Pack negative to buck 1 VIN−. Not switched, not fused.",
  },
  {
    id: "w-gnd-buck2",
    from: "lipo",
    to: "buck2",
    kind: "gnd",
    gauge: "18 AWG",
    label: "18 AWG black  unswitched",
    detail: "Pack negative to buck 2 VIN−. Not switched, not fused.",
  },
  {
    id: "w-gnd-hub",
    from: "lipo",
    to: "hub",
    kind: "gnd",
    gauge: "18 AWG",
    label: "18 AWG black  unswitched",
    detail: "Pack negative to the hub barrel jack ground.",
  },
  {
    id: "w-gnd-pi",
    from: "buck",
    to: "pi",
    kind: "gnd",
    gauge: "18 AWG",
    label: "GND",
    detail: "Buck VOUT− to Pi USB-C GND / pigtail ground.",
  },
  {
    id: "w-5v-pi",
    from: "buck",
    to: "pi",
    kind: "v5",
    gauge: "USB-C",
    label: "5.1 V  USB-C",
    detail: "Buck screw-terminal 5.1 V to Pi USB-C pigtail. Measure before connecting.",
  },
  {
    id: "w-5v-disp",
    from: "buck2",
    to: "display",
    kind: "v5",
    gauge: "USB-C",
    label: "5.1 V  USB-C",
    detail: "Buck 2 screw-terminal 5.1 V to the CrowVi USB-C power port. Measure before connecting.",
  },
  {
    id: "w-usb-up",
    from: "pi",
    to: "hub",
    kind: "usb",
    gauge: "USB-A",
    label: "USB 3 upstream",
    detail: "Pi USB 3 host to hub upstream.",
  },
  {
    id: "w-hdmi",
    from: "pi",
    to: "display",
    kind: "hdmi",
    gauge: "HDMI",
    label: "micro-HDMI 0",
    detail: "Pi micro-HDMI port 0 to CrowVi mini-HDMI in. Service loop at the hinge.",
  },
  {
    id: "w-usb-disp",
    from: "hub",
    to: "display",
    kind: "usb",
    gauge: "USB-A",
    label: "Touch USB",
    detail: "Hub data port to the panel touch USB.",
  },
  {
    id: "w-pcie",
    from: "pi",
    to: "ssd",
    kind: "usb",
    gauge: "PCIe",
    label: "PCIe ribbon",
    detail: "Pi 5 PCIe connector to the NVMe HAT. The SSD is not on USB.",
  },
  {
    id: "w-usb-kbd",
    from: "hub",
    to: "keyboard",
    kind: "usb",
    gauge: "USB-A",
    label: "2.4 GHz dongle",
    detail: "K400 dongle in a hub data port.",
  },
  {
    id: "w-usb-esp",
    from: "hub",
    to: "esp32",
    kind: "usb",
    gauge: "USB-A",
    label: "USB data",
    detail: "ESP32-S3 in a hub data port.",
  },
  {
    id: "w-fan",
    from: "cooler",
    to: "pi",
    kind: "fan",
    gauge: "JST",
    label: "J16 PWM",
    detail: "Active Cooler fan lead on the Pi J16 header.",
  },
  {
    id: "w-xt60-future",
    from: "adapter",
    to: "xt60panel",
    kind: "optional",
    gauge: "XT60",
    label: "deferred",
    detail: "Future bulkhead charge port. Not landed in v1.",
    optional: true,
  },
];

export const BOM: BomItem[] = [
  {
    id: "b-case",
    name: "Pelican 1500 Case",
    price: 175,
    category: "enclosure",
    spec: "16.75\" × 11.18\" × 6.12\" interior · sealed",
    note: "Waterproof and crushproof shell. Bought used.",
  },
  {
    id: "b-pi",
    node: "pi",
    name: "Raspberry Pi 5 (8GB)",
    price: 250,
    category: "compute",
    spec: "8 GB BCM2712",
    note: "Main computer. 8 GB lets offline maps, Wikipedia and guides run at once.",
  },
  {
    id: "b-cooler",
    node: "cooler",
    name: "Raspberry Pi Active Cooler",
    price: 7,
    category: "compute",
    spec: "Official J16 PWM cooler",
    note: "A sealed case traps heat. The cooler keeps the Pi from throttling.",
  },
  {
    id: "b-sd",
    node: "sd",
    name: "32GB SanDisk High Endurance microSD",
    price: 42,
    category: "compute",
    spec: "32 GB · High Endurance",
    note: "Backup boot card only. The OS runs from the SSD.",
  },
  {
    id: "b-ssd",
    node: "ssd",
    name: "500GB SanDisk Optimus 5100 NVMe SSD",
    price: 155,
    category: "compute",
    spec: "M.2 2280 · NVMe",
    note: "Stores offline maps, Wikipedia and survival guides. Chosen on price; the Pi can't use PCIe 4.0 speed.",
  },
  {
    id: "b-hat",
    node: "ssd",
    name: "Pimoroni NVMe Base",
    price: 21,
    category: "compute",
    spec: "NVMe HAT for Pi 5 · fits 2280",
    note: "Connects the SSD to the Pi over PCIe.",
  },
  {
    id: "b-display",
    node: "display",
    name: "CrowVi VF156T 15.6\" touchscreen",
    price: 130,
    category: "io",
    spec: "1920×1080 IPS · 300 nits · 360 × 230 × 10 mm",
    note: "Lid display with touch. Mini-HDMI for video, USB for touch, USB-C PD 5-20 V for power.",
  },
  {
    id: "b-kbd",
    node: "keyboard",
    name: "Logitech K400 Plus",
    price: 45,
    category: "io",
    spec: "2.4 GHz · trackpad",
    note: "Keyboard and trackpad in one. Parks in the base when the lid shuts.",
  },
  {
    id: "b-lipo",
    node: "lipo",
    name: "Venom VEN15187 3S 10500mAh LiPo",
    price: 170,
    category: "power",
    spec: "11.1 V · 50C · EC5 · ~116 Wh",
    note: `Powers the whole deck. ${RUNTIME}`,
  },
  {
    id: "b-adapt",
    node: "adapter",
    name: "EC5 to XT60 adapter",
    price: 11,
    category: "power",
    spec: "EC5 female → XT60 male",
    note: "The pack has an EC5 plug. The rest of the harness is XT60.",
  },
  {
    id: "b-b6",
    node: "charger",
    name: "iMAX B6 balance charger",
    price: 0,
    category: "power",
    spec: "3S balance · school stock",
    note: "The school's charger, in the laser cutter room. Balance-charges the pack.",
  },
  {
    id: "b-buck",
    node: "buck",
    name: "DROK buck converter for Pi",
    price: 25,
    category: "power",
    spec: "9-36 V in · set 5.1 V · 5 A",
    note: "Powers only the Pi and its NVMe SSD.",
  },
  {
    id: "b-buck2",
    node: "buck2",
    name: "DROK buck converter for screen",
    price: 25,
    category: "power",
    spec: "Same model · set 5.1 V · 5 A",
    note: "Powers the screen on its own rail, so it can't pull down the Pi.",
  },
  {
    id: "b-sw",
    node: "switch",
    name: "Waterproof SPST toggle switch",
    price: 11,
    category: "power",
    spec: "12 V · 30 A · boot cover",
    note: "Master on/off on the outside of the case. Breaks the positive line.",
  },
  {
    id: "b-fuseh",
    node: "fuse",
    name: "Inline ATC fuse holder",
    price: 12,
    category: "power",
    spec: "Blade holder",
    note: "Holds the fuse between the switch and the three-way split.",
  },
  {
    id: "b-fuses",
    node: "fuse",
    name: "ATC blade fuses 5-7.5A",
    price: 8,
    category: "power",
    spec: "5 A spare · 7.5 A primary",
    note: "Protects the pack and wiring from a short.",
  },
  {
    id: "b-18",
    name: "18 AWG silicone wire",
    price: 11,
    category: "wiring",
    spec: "Red + black · tinned",
    note: "Carries all power from the pack to both bucks and the hub.",
  },
  {
    id: "b-22",
    name: "22 AWG silicone wire",
    price: 20,
    category: "wiring",
    spec: "Red + black · 20 ft",
    note: "For GPIO and signal wiring.",
  },
  {
    id: "b-hs",
    name: "Heat shrink tubing",
    price: 8,
    category: "wiring",
    spec: "3:1 adhesive-lined kit",
    note: "Insulates every soldered joint.",
  },
  {
    id: "b-hub",
    node: "hub",
    name: "UGREEN 7-port powered USB hub",
    price: 50,
    category: "io",
    spec: "5× USB-A + 2× USB-C · 3 data ports",
    note: "Adds ports for touch, the K400 dongle and the ESP32-S3. Only 3 USB-A ports carry data; 2 USB-A + 2 USB-C are charge-only.",
  },
  {
    id: "b-bag",
    node: "bag",
    name: "Zeee LiPo safe bag",
    price: 13,
    category: "power",
    spec: "Fireproof charge/storage bag",
    note: "Holds the pack in the case and while charging, to contain a LiPo fire.",
  },
  {
    id: "b-ties",
    name: "Zip ties + Velcro",
    price: 7,
    category: "hardware",
    spec: "Mixed",
    note: "Zip ties for fixed runs, Velcro for anything you undo.",
  },
  {
    id: "b-m25",
    name: "M2.5 screw/standoff kit",
    price: 20,
    category: "hardware",
    spec: "Pi board holes are M2.5",
    note: "Mounts the Pi and the NVMe HAT. Their holes are M2.5.",
  },
  {
    id: "b-m3",
    name: "M3 to M5 screw kit",
    price: 17,
    category: "hardware",
    spec: "High-tensile socket head kit",
    note: "Brackets and structural mounts.",
  },
  {
    id: "b-inserts",
    name: "LuKaiSen M2-M5 brass heat-set inserts",
    price: 14,
    category: "hardware",
    spec: "180 pc",
    note: "Gives the 3D printed parts strong threads.",
  },
  {
    id: "b-print",
    name: "3D printed mounts and brackets",
    price: 0,
    category: "hardware",
    spec: "School printer and filament",
    note: "Pi tray, buck sled, brackets and the lid bezel.",
  },
  {
    id: "b-esp",
    node: "esp32",
    name: "ESP32-S3 Dev Board (Freenove)",
    price: 25,
    category: "io",
    spec: "USB device",
    note: "For Wi-Fi sensing experiments.",
  },
];

export const BOM_TOTAL = BOM.reduce((sum, item) => sum + item.price, 0);

// The sheet carries a 15% contingency for miscellaneous costs. It is only
// claimed with receipts. Kept to the cent so the totals match the sheet.
export const CONTINGENCY_RATE = 0.15;
export const CONTINGENCY = Math.round(BOM_TOTAL * CONTINGENCY_RATE * 100) / 100;
export const SHEET_TOTAL = BOM_TOTAL + CONTINGENCY;

// Estimates in watts. share is the high figure over the 29 W high total.
export const POWER_BUDGET = [
  { id: "pi", name: "Pi 5 + active cooler", watts: "8-12", share: 12 / 29 },
  { id: "ssd", name: "NVMe SSD", watts: "2-3", share: 3 / 29 },
  { id: "display", name: "CrowVi 15.6\" screen", watts: "8-12", share: 12 / 29 },
  { id: "hub", name: "Hub + dongle + ESP32", watts: "1-2", share: 2 / 29 },
];

export const BUILD_STEPS: {
  id: string;
  title: string;
  node: NodeId | null;
  body: string;
}[] = [
  {
    id: "s1",
    title: "Dry-fit the case",
    node: null,
    body: "Tape out the three base zones (battery left, Pi center, electronics right) and the lid screen rectangle in the empty Pelican 1500. Confirm the K400 still lays in the base with the lid closed. No printing, no drilling, no power.",
  },
  {
    id: "s2",
    title: "Design mounts in Fusion 360",
    node: null,
    body: "Every bracket, the Pi tray, buck sled, fuse clip, and lid bezel is modelled first. Heat-set inserts M2–M5. Pi holes are M2.5. Place intake and exhaust vents with the cooler’s airflow in mind. Print nothing until the layout is locked.",
  },
  {
    id: "s3",
    title: "Mount Pi, cooler and NVMe HAT",
    node: "pi",
    body: "Seat the Active Cooler. Fit the SSD to the Pimoroni NVMe Base and mount it under the Pi on M2.5 standoffs. Connect the PCIe ribbon. Standoff the stack in the center zone with clearance on both sides. Plug the fan into J16. Leave the USB-C power unplugged.",
  },
  {
    id: "s4",
    title: "Mount switch, fuse, bucks",
    node: "buck",
    body: "Panel-mount the marine toggle with boot cover. Mount the ATC holder where a blade can be changed. Standoff both DROK bucks in the right zone. No battery connected.",
  },
  {
    id: "s5",
    title: "Wire 11.1 V positive",
    node: "switch",
    body: "18 AWG red: XT60 pigtail → switch → fuse. After the fuse, split three ways: buck 1 VIN+, buck 2 VIN+ and the hub barrel jack. Confirm the hub adapter label first (believed 12 V 2 A). Heat-shrink every joint. Polarity marked. Switch OFF.",
  },
  {
    id: "s6",
    title: "Wire unswitched ground",
    node: "lipo",
    body: "18 AWG black: pack/adapter negative → buck 1 VIN−, buck 2 VIN− and the hub barrel ground. Then a short run from each buck to its USB-C lead ground. Ground is never switched.",
  },
  {
    id: "s7",
    title: "Set 5.1 V with a meter",
    node: "buck",
    body: "Connect a bench pack or the LiPo through the adapter with the Pi and screen disconnected. Switch on. Measure VOUT on both bucks. Turn each pot to 5.10–5.15 V. Switch off. If you cannot hold 5.1 V, stop. Do not guess.",
  },
  {
    id: "s8",
    title: "Land power on the Pi, screen and hub",
    node: "pi",
    body: "USB-C pigtail from buck 1 screw terminals to the Pi. USB-C lead from buck 2 to the CrowVi power port. Check the hub branch reads battery voltage at the barrel plug before plugging it in. Do not use the DROK ‘fast charge’ USB jacks.",
  },
  {
    id: "s9",
    title: "Data: HDMI, hub, touch, dongle, ESP32",
    node: "hub",
    body: "micro-HDMI 0 to the lid panel with a hinge service loop. Hub upstream to Pi USB 3. Hub downstream data ports: screen touch USB, K400 dongle, ESP32-S3. Zip-tie the fixed 18 AWG runs. A powered hub can backfeed 5 V into the Pi through the upstream cable. If the Pi reboots oddly, use a power-blocking USB cable.",
  },
  {
    id: "s10",
    title: "First boot, case open",
    node: "ssd",
    body: "Backup card out, so the Pi boots from the SSD. Battery in the LiPo bag, case open. Switch on. Confirm both bucks still hold 5.1 V under load. Watch SoC temperature. If the cooler cannot hold a usable temperature, enlarge vents before the lid ever closes.",
  },
  {
    id: "s11",
    title: "Charge discipline",
    node: "charger",
    body: "To charge: switch off, unplug EC5, remove the pack in its bag, iMAX B6 balance charge attended. No in-case charging in v1. XT60 bulkhead stays deferred.",
  },
];

export const SAFETY_RULES = [
  {
    title: "LiPo is the hazard",
    body: "The pack can dump enormous current into a short and can ignite. It lives in the fireproof bag. It is charged on the B6, attended, never inside a closed Pelican.",
  },
  {
    title: "Fuse before the buck",
    body: "Circuit order is pack → switch → 5–7.5 A ATC → buck → Pi. Do not reorder. A fuse on the 5 V side does not protect a pack-side short.",
  },
  {
    title: "Switch the positive only",
    body: "The marine toggle breaks 11.1 V red. Black ground is continuous. Switching ground leaves the pack positive live on every terminal inside the case.",
  },
  {
    title: "Measure 5.1 V before the Pi",
    body: "The DROK is adjustable and its USB jack may be a fast-charge port. A 9 V QC blip will destroy the Pi 5. Meter the screw terminals every time you touch the pot.",
  },
  {
    title: "18 AWG for power, 22 AWG for signals",
    body: "Battery, switch, fuse, buck, Pi, and hub power are 18 AWG silicone. 22 AWG is GPIO only. Heat-shrink every soldered joint.",
  },
  {
    title: "Active cooler + vents",
    body: "A sealed Pelican without intake and exhaust will cook the Pi even with the official cooler. Place both vents in Fusion 360. First thermal test is always with the lid open.",
  },
];

export const CASE_ZONES = [
  {
    id: "left",
    title: "Left · battery",
    body: "Venom 3S in the LiPo bag, EC5 pigtail with a service loop. Nothing metallic loose against the pack.",
  },
  {
    id: "center",
    title: "Center · compute",
    body: "Pi 5 on M2.5 standoffs with the Active Cooler and the NVMe HAT stacked. Airflow clearance both sides, nothing solid directly above the fan.",
  },
  {
    id: "right",
    title: "Right · power + hub",
    body: "Both buck converters, the switch and inline fuse, the three-way split and the UGREEN hub. Short 18 AWG runs. Storage sits on the Pi, so nothing else competes for this corner.",
  },
  {
    id: "lid",
    title: "Lid · display",
    body: "CrowVi 15.6\" in a printed bezel, ideally bolted to the five moulded lid bosses. Mini-HDMI plus two USB-C through the hinge with slack.",
  },
  {
    id: "base",
    title: "Base · keyboard park",
    body: "K400 Plus lays in the front 141 mm of floor when the lid closes. That leaves about 150 mm at the back for everything else, which is what drives the whole layout.",
  },
];

export const WIRE_LEGEND: { kind: WireKind; label: string; hint: string }[] = [
  { kind: "pos11", label: "11.1 V +", hint: "18 AWG red · switched & fused" },
  { kind: "gnd", label: "Ground", hint: "18 AWG black · unswitched" },
  { kind: "v5", label: "5.1 V rails", hint: "Buck 1 · Pi only, buck 2 · screen" },
  { kind: "usb", label: "USB", hint: "Data · hub map · PCIe to SSD" },
  { kind: "hdmi", label: "HDMI", hint: "Pi micro-HDMI 0 → panel" },
  { kind: "fan", label: "Fan", hint: "J16 PWM" },
  { kind: "optional", label: "Deferred", hint: "Dashed · not in v1" },
];

export function wiresFor(id: NodeId | null) {
  if (!id) return WIRES;
  return WIRES.filter((w) => w.from === id || w.to === id);
}

export function relatedNodes(id: NodeId | null): Set<NodeId> {
  const set = new Set<NodeId>();
  if (!id) return set;
  set.add(id);
  for (const w of WIRES) {
    if (w.from === id || w.to === id) {
      set.add(w.from);
      set.add(w.to);
    }
  }
  return set;
}

export const NODE_LIST = Object.values(NODES);
