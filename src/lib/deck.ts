export type NodeId =
  | "lipo"
  | "adapter"
  | "fuse"
  | "switch"
  | "buck"
  | "pd"
  | "pi"
  | "cooler"
  | "hub"
  | "display"
  | "ssd"
  | "keyboard"
  | "esp32"
  | "gps"
  | "alarm"
  | "sd"
  | "charger"
  | "bag";

export type WireKind = "pos11" | "gnd" | "v5" | "usb" | "hdmi" | "fan";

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

export const RUNTIME = "Estimated 3.1-4.7 h, to be confirmed by bench testing.";

export const NODES: Record<NodeId, DeckNode> = {
  lipo: {
    id: "lipo",
    name: "Venom VEN15187 LiPo",
    short: "3S LiPo",
    kicker: "Energy store",
    status: "required",
    zone: "power",
    voltage: "11.1 V nom · 12.6 V full · alarm at 10.5 V",
    current: "10 500 mAh · 50C · ~116 Wh",
    connector: "EC5 (battery side)",
    price: 170,
    summary:
      "Three-cell lithium polymer pack that feeds the entire deck. Lives in the left zone of the Pelican 1500, inside a fireproof LiPo bag. Never charge it through the buck converter.",
    wiring: [
      "Positive (red, 18 AWG) leaves the pack through the EC5 → XT60 adapter, then the 7.5 A fuse, then the switch. After the switch it splits three ways: the DROK buck, the PD converter and the hub.",
      "Negative (black, 18 AWG) is never switched. It runs from the pack to the buck VIN−, the PD converter ground and the hub ground.",
      "The balance lead feeds the low-voltage alarm in use, and the iMAX B6 when charging. Never tap it for power.",
    ],
    warnings: [
      "LiPo fire risk. Store and charge in the Zeee fireproof bag. Never leave a charging pack unattended.",
      "Do not pinch, puncture, or tightly strap the pack against the Pi cooler.",
      "If the pack swells, puffs, or exceeds ~60 °C, retire it.",
      "When the alarm beeps, shut down and stop. Never run the pack below 3.0 V per cell.",
    ],
    notes: [
      `Runtime math: 11.1 V × 10.5 Ah = 116.5 Wh. With 80% usable capacity and ~90% conversion efficiency, about 84 Wh reaches the parts. The load is 18-27 W. ${RUNTIME}`,
      "Charge outside the case. Unplug the EC5 and put the pack on the iMAX B6.",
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
      "The Venom pack ships with EC5. The rest of the power system is XT60. This pigtail is the only adapter in the high-current path. Keep it short and strain-relieved.",
    wiring: [
      "EC5 female mates to the battery. XT60 male feeds the fuse holder and the unswitched ground harness.",
      "Treat this as a service disconnect. Unplug here before any soldering, fuse change, or charger work.",
    ],
    warnings: [
      "XT60 and EC5 are polarized but easy to force if you rush. Confirm red-to-red before mating.",
      "Leave a service loop. You will unplug this joint for every charge.",
    ],
    notes: ["Buy a 2-pack. Keep the spare in the case lid pocket."],
  },
  fuse: {
    id: "fuse",
    name: "Inline ATC fuse",
    short: "5–7.5 A fuse",
    kicker: "Short protection",
    status: "required",
    zone: "power",
    voltage: "On 11.1 V positive, right after the pack",
    current: "5 A spare · 7.5 A primary",
    connector: "ATC / ATO blade · inline holder",
    price: 20,
    summary:
      "The only over-current device on the battery side. It sits as close to the pack as possible, before the switch and the three-way split. A short anywhere after it blows the fuse instead of dumping 50C from the pack.",
    wiring: [
      "18 AWG red from the XT60 adapter → fuse holder input.",
      "18 AWG red from fuse holder output → master switch.",
      "Heat-shrink both crimps. Mount the holder where you can change the blade without unpacking the Pi.",
    ],
    warnings: [
      "Never bypass a blown fuse with foil or a higher rating. Find the short first.",
      "Size: 27 W at the 10.5 V alarm point, after 90% conversion, is about 2.9 A. That is under 5 A. 7.5 A is the working fuse. 5 A is the spare.",
    ],
    notes: ["Holder and blades are separate line items on the sheet. Buy ATC, not mini, so gloved hands can change it."],
  },
  switch: {
    id: "switch",
    name: "SPST toggle switch",
    short: "Master switch",
    kicker: "Inside the case",
    status: "required",
    zone: "power",
    voltage: "Switches 11.1 V positive only",
    current: "30 A rated · ~2-3 A typical",
    connector: "2-pin screw or solder lugs",
    price: 11,
    summary:
      "Waterproof marine SPST with a boot cover. It is the master power switch. It mounts inside the case next to the battery, so no holes are drilled in the Pelican. It breaks the positive 11.1 V line only. Ground stays continuous.",
    wiring: [
      "18 AWG red in from the fuse holder.",
      "18 AWG red out to the three-way split: DROK buck, PD converter and hub.",
      "Do not switch the ground. Switching ground leaves the pack positive live inside the case.",
    ],
    warnings: [
      "Switch must be OFF before mating the XT60.",
      "To turn off, shut down from the OS first. Wait for the green LED to stop, then flip the switch.",
    ],
    notes: ["Joinfworld 12 V DC 30 A waterproof toggle, 4-pack. Use one, keep a spare."],
  },
  buck: {
    id: "buck",
    name: "DROK buck (Pi)",
    short: "Buck · Pi",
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
      "VIN+ ← switched, fused 18 AWG red from the split. VIN− ← unswitched 18 AWG black from the pack.",
      "VOUT (5.1 V) → USB-C pigtail (20 AWG, 5 A) → Pi USB-C.",
      "Set the output with a multimeter on the screw terminals BEFORE the Pi is connected. Target 5.10–5.15 V.",
    ],
    warnings: [
      "CRITICAL: the listing is a ‘fast charge’ USB module. QC/FCP ports can jump to 9 V or 12 V and will kill a Pi 5. Do not use the USB-A jack. Use the USB-C pigtail on the screw terminals.",
      "Do not connect the Pi while adjusting the pot. A slip to 8 V is a dead board.",
      "The Pi 5 and SSD draw about 10-15 W. That fits well inside the 25 W ceiling, because the screen and hub have their own power.",
    ],
    notes: [
      "Mount in the right zone with standoffs and air around it. The module runs warm at 3 A.",
      "If the pack sags under 9 V the buck drops out. The alarm beeps well before that, at 3.5 V per cell (10.5 V).",
    ],
  },
  pd: {
    id: "pd",
    name: "Konnected USB-C PD converter (screen)",
    short: "PD converter",
    kicker: "12 V → USB-C PD",
    status: "required",
    zone: "power",
    voltage: "IN 10–30 V · USB-C PD out",
    current: "65 W max · screen draws 7-10 W",
    connector: "Bare-wire input · right-angle USB-C out",
    price: 33,
    summary:
      "Powers the MSI screen over proper USB-C PD, separate from the Pi's buck, so the screen cannot pull down the Pi's 5.1 V. It agrees the voltage with the screen itself, so there is nothing to adjust. Reverse-polarity and short-circuit protected. Rated -20 to 60 °C.",
    wiring: [
      "Input + ← switched, fused 18 AWG red from the split. Input − ← unswitched 18 AWG black from the pack.",
      "Right-angle USB-C → one of the screen's two USB-C ports. The right angle lets the plug sit flat in the lid.",
    ],
    warnings: [
      "Input floor is 10 V. The alarm at 3.5 V per cell (10.5 V) beeps before the screen drops out.",
      "Buy the right-angle version, not the straight one.",
    ],
    notes: ["Mounts beside the DROK buck in the right zone."],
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
      "The main computer. 8 GB lets offline maps, Wikipedia and guides run at once. It boots from the 512 GB NVMe SSD. The microSD is a backup boot card only.",
    wiring: [
      "Power: USB-C pigtail from the DROK buck at 5.1 V. Do not feed 5 V into the 40-pin header unless you accept bypassing USB-C protection.",
      "Video: micro-HDMI port 0 (the one nearest the USB-C power jack) → Twozoh cable → MSI mini-HDMI.",
      "USB: one USB 3 port → UGREEN hub upstream. Another USB port → VK-162 GPS.",
      "Storage: NVMe Base on the PCIe ribbon connector. The SSD is not on USB.",
      "Cooling: Active Cooler on the J16 4-pin fan connector. No extra wiring.",
    ],
    warnings: [
      "The Active Cooler is required. A bare Pi 5 will throttle under load in minutes.",
      "Center zone of the case. Keep the space above the cooler clear.",
      "M2.5 standoffs only. The board holes are not M3.",
    ],
    notes: [
      "Run the 30-minute lid-open thermal check. If the SoC passes 80 °C at load, fix the cooler clearance before field use.",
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
      "Official Raspberry Pi Active Cooler. Heatsink plus PWM fan. Required, because the Pi sits deep in the base of the case.",
    wiring: [
      "Press onto the Pi 5 metal can. Plug the fan into J16. No 18 AWG, no extra power tap.",
    ],
    warnings: [
      "Leave vertical clearance in the 3D-printed Pi tray so the fan can move air. Do not bury the cooler in foam.",
      "The deck only runs with the lid open. Heat escapes through the open lid. There are no holes in the case.",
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
    connector: "5.5 × 2.1 mm barrel power · upstream to Pi USB 3 · 5× USB-A + 2× USB-C down",
    price: 50,
    summary:
      "The Pi 5 runs out of ports fast. The hub adds data ports for the screen touch, the K400 dongle and the ESP32-S3. It runs on battery power, not on the Pi.",
    wiring: [
      "Barrel jack ← switched, fused battery voltage (11.1–12.6 V) from the split, through the 5.5 × 2.1 mm pigtail. Red goes to the center pin.",
      "Check the hub plug is 5.5 × 2.1 mm and center-positive. The stock adapter is believed to be 12 V 2 A. Confirm the adapter label before wiring.",
      "Upstream cable: hub → Pi USB 3.",
      "Data ports (3× USB-A): screen touch, K400 dongle, ESP32-S3.",
    ],
    warnings: [
      "If you power the hub from the Pi, you have not built a powered hub. Stability issues will show up as touch and USB dropouts.",
      "A powered hub can backfeed 5 V into the Pi through the upstream cable. If the Pi reboots oddly, use a power-blocking USB cable.",
      "Keep the battery run to the hub short and tied down.",
    ],
    notes: [
      "Only 3 USB-A ports carry data. The other 2 USB-A and 2 USB-C ports are charge-only.",
    ],
  },
  display: {
    id: "display",
    name: "MSI Pro MP161E6T 15.6\" touch",
    short: "15.6\" display",
    kicker: "Lid panel",
    status: "required",
    zone: "io",
    voltage: "USB-C PD, up to 15 W per port · ~7 W typical, 10 W max",
    connector: "1× mini-HDMI · 2× USB-C (either takes PD power)",
    price: 129.99,
    summary:
      "1920x1080 IPS, 250 nits, 10-point touch. 356.35 x 210.47 x 13.5 mm without the stand, 0.89 kg. A 3D-printed plate bolts to its 75 x 75 mm VESA holes and fixes to the lid bosses. The kickstand comes off.",
    wiring: [
      "Video: Pi micro-HDMI 0 → Twozoh 0.5 m cable → screen mini-HDMI. Leave a service loop at the hinge.",
      "Power: Konnected PD converter → one screen USB-C.",
      "Touch: the other screen USB-C → a hub data port.",
    ],
    warnings: [
      "The Pi 5 USB-C port is power input only, with no DisplayPort alt mode. So video goes over mini-HDMI, and three cables cross the hinge.",
      "Hinge fatigue will kill a taut cable bundle. Leave slack, strain-relieve both ends, and route at the hinge axis so the loom twists rather than stretches.",
      "Touch needs a USB-C to USB-A cable into the hub, because the hub's USB-C ports are charge-only. Check what ships in the box.",
      "250 nits is dim in direct sun. Plan a printed hood.",
    ],
    notes: [
      "The 356 x 210 mm panel in the 435 x 292.6 mm lid opening leaves about 39 mm each side and 41 mm top and bottom.",
      "Check the plate against the five moulded lid bosses before printing it.",
    ],
  },
  ssd: {
    id: "ssd",
    name: "TEAMGROUP MP33 512 GB + Pimoroni NVMe Base",
    short: "NVMe storage",
    kicker: "Boot + all user data",
    status: "required",
    zone: "compute",
    connector: "M.2 2280 NVMe on the Pi 5 PCIe lane",
    price: 140.99,
    summary:
      "Internal NVMe SSD on a Pimoroni NVMe Base. It holds the OS and the offline payload: Kiwix Wikipedia, maps and survival guides. The deck boots from it. The microSD is a backup boot card only.",
    wiring: [
      "The Base seats on the Pi 5 PCIe FFC connector. No power harness of its own.",
      "Enable PCIe in config.txt. Third-party 2280 boards are not HAT+ compliant and will not auto-configure.",
    ],
    warnings: [
      "The MP33 is M.2 2280. The official Raspberry Pi M.2 HAT+ only takes 2230 or 2242, so it will not fit. The Pimoroni NVMe Base takes 2280.",
      "Mount the Base below the Pi. That keeps the space above the cooler clear.",
    ],
    notes: [
      "The MP33 is on Pimoroni's tested drive list for the NVMe Base.",
      "It is a PCIe Gen3 drive, but the Pi 5 link is Gen2 x1, roughly 450-500 MB/s. The Pi sets the speed, not the drive.",
      "512 GB is sized against the real payload: Wikipedia with images is about 110 GB, BC map data about 20 GB, references a few GB.",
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
      "Confirm the K400 still fits beside the three interior zones when the lid shuts. The board is ~14\" wide.",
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
  gps: {
    id: "gps",
    name: "VK-162 USB GPS",
    short: "GPS",
    kicker: "Position",
    status: "required",
    zone: "io",
    connector: "USB-A, on a Pi USB port",
    price: 10,
    summary:
      "Shows your position on the offline maps with no cell service. It plugs into a Pi USB port. Its cable lets it sit on top of the case, where it can see the sky.",
    wiring: ["USB into a Pi USB port. Nothing else."],
    warnings: ["It needs a clear view of the sky. Set it on top of the case, not down in the base."],
    notes: ["Stows in the left zone when packed."],
  },
  alarm: {
    id: "alarm",
    name: "ShareGoo LiPo low-voltage alarm",
    short: "Low-V alarm",
    kicker: "Battery guard",
    status: "required",
    zone: "power",
    voltage: "Set ~3.5 V per cell (10.5 V for the pack)",
    connector: "3S balance lead",
    price: 12.96,
    summary:
      "Plugs into the pack's balance lead and beeps before the cells drain too low. When it beeps, shut down and stop.",
    wiring: ["Balance lead only. It is not in the power path."],
    warnings: [
      "Never run the pack below 3.0 V per cell. That damages the cells.",
      "Fit and test it before first power-on.",
    ],
    notes: ["2-pack. The second one is a spare."],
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
    warnings: ["Not optional. A Pelican will not contain a LiPo fire. It will hold the heat in."],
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
    to: "fuse",
    kind: "pos11",
    gauge: "XT60",
    label: "XT60 +  18 AWG",
    detail: "Adapter XT60 male to the fuse holder. 18 AWG red. Keep it short.",
  },
  {
    id: "w-fuse-sw",
    from: "fuse",
    to: "switch",
    kind: "pos11",
    gauge: "18 AWG",
    label: "18 AWG red",
    detail: "Fused 11.1 V positive to the master switch.",
  },
  {
    id: "w-sw-buck",
    from: "switch",
    to: "buck",
    kind: "pos11",
    gauge: "18 AWG",
    label: "VIN+",
    detail: "Switched, fused 11.1 V into the buck VIN+.",
  },
  {
    id: "w-sw-pd",
    from: "switch",
    to: "pd",
    kind: "pos11",
    gauge: "18 AWG",
    label: "IN+",
    detail: "Switched, fused 11.1 V into the PD converter input.",
  },
  {
    id: "w-sw-hub",
    from: "switch",
    to: "hub",
    kind: "pos11",
    gauge: "18 AWG",
    label: "11.1–12.6 V hub PWR",
    detail: "Switched, fused battery voltage through the 5.5 × 2.1 mm barrel pigtail to the hub. Red to the center pin. The hub adapter is believed to be 12 V 2 A. Confirm the label.",
  },
  {
    id: "w-gnd-pack",
    from: "lipo",
    to: "buck",
    kind: "gnd",
    gauge: "18 AWG",
    label: "18 AWG black  unswitched",
    detail: "Pack negative to the buck VIN−. Not switched, not fused.",
  },
  {
    id: "w-gnd-pd",
    from: "lipo",
    to: "pd",
    kind: "gnd",
    gauge: "18 AWG",
    label: "18 AWG black  unswitched",
    detail: "Pack negative to the PD converter input −. Not switched, not fused.",
  },
  {
    id: "w-gnd-hub",
    from: "lipo",
    to: "hub",
    kind: "gnd",
    gauge: "18 AWG",
    label: "18 AWG black  unswitched",
    detail: "Pack negative to the barrel pigtail ground.",
  },
  {
    id: "w-gnd-pi",
    from: "buck",
    to: "pi",
    kind: "gnd",
    gauge: "18 AWG",
    label: "GND",
    detail: "Buck VOUT− to the USB-C pigtail ground.",
  },
  {
    id: "w-5v-pi",
    from: "buck",
    to: "pi",
    kind: "v5",
    gauge: "USB-C",
    label: "5.1 V  USB-C",
    detail: "Buck screw terminals to the Pi through the 20 AWG USB-C pigtail. Measure before connecting.",
  },
  {
    id: "w-pd-disp",
    from: "pd",
    to: "display",
    kind: "v5",
    gauge: "USB-C",
    label: "USB-C PD",
    detail: "Right-angle USB-C from the PD converter to one screen USB-C port.",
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
    detail: "Pi micro-HDMI port 0 to the MSI mini-HDMI, on the Twozoh 0.5 m cable. Service loop at the hinge.",
  },
  {
    id: "w-usb-disp",
    from: "hub",
    to: "display",
    kind: "usb",
    gauge: "USB-A",
    label: "Touch USB",
    detail: "Hub data port to the screen's second USB-C, for touch.",
  },
  {
    id: "w-pcie",
    from: "pi",
    to: "ssd",
    kind: "usb",
    gauge: "PCIe",
    label: "PCIe ribbon",
    detail: "Pi 5 PCIe connector to the NVMe Base. The SSD is not on USB.",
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
    id: "w-usb-gps",
    from: "pi",
    to: "gps",
    kind: "usb",
    gauge: "USB-A",
    label: "USB",
    detail: "VK-162 GPS in a Pi USB port.",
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
    note: "Keeps the Pi from overheating and throttling.",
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
    name: "TEAMGROUP MP33 512GB NVMe SSD",
    price: 119.99,
    category: "compute",
    spec: "M.2 2280 · PCIe Gen3",
    note: "Stores offline maps, Wikipedia and survival guides. On Pimoroni's tested list for the NVMe Base.",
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
    name: "MSI Pro MP161E6T 15.6\" touchscreen",
    price: 129.99,
    category: "io",
    spec: "1920×1080 IPS · 250 nits · 10-point touch",
    note: "Mini-HDMI for video. One USB-C for PD power, the other for touch. 75 mm VESA holes for the lid plate.",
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
    id: "b-pd",
    node: "pd",
    name: "Konnected DC to USB-C PD converter",
    price: 33,
    category: "power",
    spec: "10-30 V in · 65 W · right-angle",
    note: "Powers the screen over USB-C PD. Nothing to adjust.",
  },
  {
    id: "b-sw",
    node: "switch",
    name: "Waterproof SPST toggle switch",
    price: 11,
    category: "power",
    spec: "12 V · 30 A · boot cover",
    note: "Master on/off, mounted inside the case next to the battery. Breaks the positive line.",
  },
  {
    id: "b-fuseh",
    node: "fuse",
    name: "Inline ATC fuse holder",
    price: 12,
    category: "power",
    spec: "Blade holder",
    note: "Holds the fuse right after the pack, before the switch.",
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
    note: "Carries all power from the pack to the buck, the PD converter and the hub.",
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
    note: "Battery-powered. Adds ports for touch, the K400 dongle and the ESP32-S3. Only 3 USB-A ports carry data; 2 USB-A + 2 USB-C are charge-only.",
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
    note: "Mounts the Pi and the NVMe Base. Their holes are M2.5.",
  },
  {
    id: "b-m3",
    name: "M3 to M5 screw kit",
    price: 17,
    category: "hardware",
    spec: "High-tensile socket head kit",
    note: "Brackets to the case, and the screen plate to the lid.",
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
    note: "Pi tray, buck sled, brackets and the screen plate.",
  },
  {
    id: "b-gps",
    node: "gps",
    name: "VK-162 USB GPS",
    price: 10,
    category: "io",
    spec: "USB · on a Pi port",
    note: "Shows position on the offline maps. Its cable lets it sit on top of the case for sky view.",
  },
  {
    id: "b-hdmi",
    node: "display",
    name: "Twozoh micro-HDMI to mini-HDMI cable",
    price: 19,
    category: "wiring",
    spec: "0.5 m",
    note: "Video from the Pi to the screen, with slack to bend through the hinge.",
  },
  {
    id: "b-pig-c",
    node: "buck",
    name: "USB-C to bare-wire pigtail (2-pack)",
    price: 10.99,
    category: "wiring",
    spec: "20 AWG · 5 A",
    note: "Buck screw terminals to the Pi's USB-C. The second one is a spare.",
  },
  {
    id: "b-pig-dc",
    node: "hub",
    name: "5.5 × 2.1 mm male barrel pigtail (2-pack)",
    price: 12,
    category: "wiring",
    spec: "Center-positive",
    note: "Battery branch to the hub's power jack. Red to the center pin. The second one is a spare.",
  },
  {
    id: "b-alarm",
    node: "alarm",
    name: "ShareGoo LiPo low-voltage alarm (2-pack)",
    price: 12.96,
    category: "power",
    spec: "Balance lead · set 3.5 V/cell",
    note: "Beeps before the cells drain too low. The second one is a spare.",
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

// Estimates in watts. share is the high figure over the 27 W high total.
export const POWER_BUDGET = [
  { id: "pi", name: "Pi 5 + active cooler", watts: "8-12", share: 12 / 27 },
  { id: "ssd", name: "NVMe SSD", watts: "2-3", share: 3 / 27 },
  { id: "display", name: "MSI 15.6\" screen", watts: "7-10", share: 10 / 27 },
  { id: "hub", name: "Hub + dongle + ESP32 + GPS", watts: "1-2", share: 2 / 27 },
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
    body: "Tape out the three base zones (battery left, Pi center, electronics right) and the screen in the lid. Confirm the K400 still lies in the base with the lid closed. No printing, no drilling, no power.",
  },
  {
    id: "s2",
    title: "Design mounts in Fusion 360",
    node: null,
    body: "Model every bracket first: the Pi tray, buck sled, fuse and switch clip, and the screen plate. Heat-set inserts M2–M5. Pi holes are M2.5. No holes in the case. Print nothing until the layout is locked.",
  },
  {
    id: "s3",
    title: "Mount Pi, cooler and NVMe Base",
    node: "pi",
    body: "Seat the Active Cooler. Fit the TEAMGROUP SSD to the Pimoroni NVMe Base and mount it under the Pi on M2.5 standoffs. Connect the PCIe ribbon. Standoff the stack in the center zone. Plug the fan into J16. Leave the USB-C power unplugged.",
  },
  {
    id: "s4",
    title: "Mount the screen in the lid",
    node: "display",
    body: "Take the kickstand off the MSI. Bolt the printed plate to its 75 mm VESA holes. Fix the plate to the lid bosses. Check the lid still closes over the K400.",
  },
  {
    id: "s5",
    title: "Mount fuse, switch, buck, PD converter",
    node: "switch",
    body: "Mount the ATC fuse holder and the toggle switch inside the case, next to the battery. Keep the fuse as close to the pack as you can. Mount the DROK buck and the Konnected PD converter in the right zone. No battery connected.",
  },
  {
    id: "s6",
    title: "Wire 11.1 V positive",
    node: "fuse",
    body: "18 AWG red: XT60 pigtail → 7.5 A fuse → switch. After the switch, split three ways: buck VIN+, PD converter input and the barrel pigtail to the hub. Barrel red goes to the center pin. Confirm the hub adapter label first (believed 12 V 2 A). Heat-shrink every joint. Switch OFF.",
  },
  {
    id: "s7",
    title: "Wire unswitched ground",
    node: "lipo",
    body: "18 AWG black: pack negative → buck VIN−, PD converter input − and the barrel pigtail ground. Then a short run from the buck to the USB-C pigtail ground. Ground is never switched.",
  },
  {
    id: "s8",
    title: "Set the buck to 5.1 V",
    node: "buck",
    body: "Pi and screen unplugged. Connect the pack through the adapter. Switch on. Meter the DROK screw terminals. Turn the pot to 5.10–5.15 V. Switch off. The PD converter needs no adjusting. If you cannot hold 5.1 V, stop. Do not guess.",
  },
  {
    id: "s9",
    title: "Fit and test the low-voltage alarm",
    node: "alarm",
    body: "Plug the ShareGoo alarm into the balance lead. Set it to about 3.5 V per cell. Check it reads all three cells. Do this before first power-on.",
  },
  {
    id: "s10",
    title: "Land power on the Pi, screen and hub",
    node: "pi",
    body: "USB-C pigtail from the buck screw terminals to the Pi. PD converter USB-C to one screen USB-C port. Check the barrel pigtail reads battery voltage, then plug it into the hub. Do not use the DROK ‘fast charge’ USB jack.",
  },
  {
    id: "s11",
    title: "Data: HDMI, hub, touch, dongle, ESP32, GPS",
    node: "hub",
    body: "Twozoh cable from micro-HDMI 0 to the screen mini-HDMI, with a hinge service loop. Hub upstream to Pi USB 3. The screen's other USB-C to a hub data port, for touch. K400 dongle and ESP32-S3 in the other hub data ports. VK-162 GPS in a Pi USB port. Its cable lets it sit on top of the case for sky view. A powered hub can backfeed 5 V into the Pi. If the Pi reboots oddly, use a power-blocking USB cable.",
  },
  {
    id: "s12",
    title: "First boot, lid open",
    node: "ssd",
    body: "Backup card out, so the Pi boots from the SSD. Pack in the LiPo bag. Lid open. Switch on. Confirm the buck still holds 5.1 V under load.",
  },
  {
    id: "s13",
    title: "30-minute lid-open thermal check",
    node: "cooler",
    body: "Lid open. Run maps and Wikipedia hard for 30 minutes. Log the SoC temperature with vcgencmd measure_temp. It should stay under 80 °C. If it does not, fix the cooler clearance before field use. The deck never runs with the lid closed.",
  },
  {
    id: "s14",
    title: "Shut down properly",
    node: "switch",
    body: "Shut down from the OS. Wait for the green LED to stop. Then flip the switch. Never cut power during an update.",
  },
  {
    id: "s15",
    title: "Charge discipline",
    node: "charger",
    body: "To charge: shut down, switch off, unplug EC5, take the pack out in its bag. Balance-charge on the iMAX B6, attended. Charging always happens outside the case.",
  },
];

export const SAFETY_RULES = [
  {
    title: "LiPo is the hazard",
    body: "The pack can dump enormous current into a short and can ignite. It lives in the fireproof bag. It is charged on the B6, attended, never inside a closed Pelican.",
  },
  {
    title: "Fuse first, right at the pack",
    body: "Circuit order is pack → 7.5 A ATC fuse → switch → three-way split: DROK buck to the Pi, PD converter to the screen, battery to the hub. The fuse sits as close to the pack as possible, so it protects everything after it, the switch included. Do not reorder. A fuse on the 5 V side does not protect a pack-side short.",
  },
  {
    title: "Switch the positive only",
    body: "The toggle is inside the case, next to the battery. It breaks 11.1 V red. Black ground is continuous and never switched. Switching ground leaves the pack positive live on every terminal inside the case.",
  },
  {
    title: "Meter the buck first",
    body: "The DROK is adjustable, and its USB jack may be a fast-charge port. A 9 V QC blip will destroy the Pi 5. Meter its screw terminals at 5.1 V before the Pi is connected, and again every time you touch the pot. The Konnected PD converter needs no adjusting. It agrees the voltage with the screen over USB-C.",
  },
  {
    title: "18 AWG for power, 22 AWG for signals",
    body: "Battery, fuse, switch, buck, PD converter and the hub power run are 18 AWG silicone. 22 AWG is GPIO only. Heat-shrink every soldered joint.",
  },
  {
    title: "Low-voltage alarm",
    body: "The ShareGoo alarm plugs into the balance lead, set to about 3.5 V per cell. When it beeps, shut down and stop. Never run the pack below 3.0 V per cell. Fit and test it before first power-on.",
  },
  {
    title: "Lid open, no holes",
    body: "No holes are cut or drilled in the Pelican. The deck only runs with the lid open, because the screen is in the lid. Heat escapes through the open lid. Closed means off. Pass a 30-minute lid-open thermal check before field use.",
  },
  {
    title: "Shut down before the switch",
    body: "Shut down from the OS. Wait for the green LED to stop. Then flip the switch. Never cut power during an update. It can corrupt the SSD.",
  },
];

export const CASE_ZONES = [
  {
    id: "left",
    title: "Left · battery",
    body: "Venom 3S in the LiPo bag, EC5 pigtail with a service loop. The fuse and master switch sit right beside it, so the unfused run is as short as possible. The low-voltage alarm rides on the balance lead. The GPS stows here when packed.",
  },
  {
    id: "center",
    title: "Center · compute",
    body: "Pi 5 on M2.5 standoffs with the Active Cooler on top and the NVMe Base underneath. Nothing solid directly above the fan.",
  },
  {
    id: "right",
    title: "Right · power + hub",
    body: "The DROK buck for the Pi, the Konnected PD converter for the screen, the UGREEN hub and the ESP32-S3. Short 18 AWG runs.",
  },
  {
    id: "lid",
    title: "Lid · display",
    body: "MSI 15.6\" on a printed plate, bolted to its 75 mm VESA holes and fixed to the lid bosses. Kickstand removed. Mini-HDMI plus two USB-C through the hinge with slack.",
  },
  {
    id: "heat",
    title: "Heat · lid open only",
    body: "No holes in the case. The deck runs with the lid open, so heat escapes through the open lid. Closed means off.",
  },
  {
    id: "base",
    title: "Base · keyboard park",
    body: "K400 Plus lays in the front 141 mm of floor when the lid closes. That leaves about 150 mm at the back for everything else, which is what drives the whole layout.",
  },
];

export const WIRE_LEGEND: { kind: WireKind; label: string; hint: string }[] = [
  { kind: "pos11", label: "11.1 V +", hint: "18 AWG red · fused & switched" },
  { kind: "gnd", label: "Ground", hint: "18 AWG black · unswitched" },
  { kind: "v5", label: "Regulated", hint: "Buck 5.1 V to the Pi · USB-C PD to the screen" },
  { kind: "usb", label: "USB", hint: "Data · hub map · PCIe to SSD" },
  { kind: "hdmi", label: "HDMI", hint: "Pi micro-HDMI 0 → panel" },
  { kind: "fan", label: "Fan", hint: "J16 PWM" },
];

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
