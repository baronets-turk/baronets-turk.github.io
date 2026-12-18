{
Course.glossary({
  'kernel': { term: { en: 'kernel', ru: 'ядро' }, en: 'The program that runs first and owns the hardware: memory, CPU time, devices. Applications ask the kernel for access to these resources. Linux is Android\'s kernel; the kernel in this book takes its place.', ru: 'Программа, которая запускается первой и владеет железом: памятью, временем процессора, устройствами. Приложения обращаются за всем этим к ядру. Ядро Android — Linux; в этой книге вместо него запускается другое ядро.' },
  'bootloader': { term: { en: 'bootloader', ru: 'загрузчик' }, en: 'The small program that runs when the phone powers on, before any kernel. It finds a kernel, copies it into memory and jumps to it. On the OnePlus 5 it is Qualcomm\'s [[ABL]].', ru: 'Маленькая программа, которая работает при включении телефона, до любого ядра. Она находит ядро, копирует его в память и прыгает в него. На OnePlus 5 это [[ABL]] от Qualcomm.' },
  'abl': { term: { en: 'ABL', ru: 'ABL' }, en: 'Qualcomm\'s Android bootloader on this phone: a [[UEFI]] application called LinuxLoader. It lives in the <code>abl</code> partition; Qualcomm publishes its source.', ru: 'Загрузчик Android от Qualcomm на этом телефоне: [[UEFI]]-приложение LinuxLoader. Он лежит в разделе <code>abl</code>; Qualcomm публикует его исходники.' },
  'fastboot': { term: { en: 'fastboot', ru: 'fastboot' }, en: 'A USB protocol spoken by the bootloader, and the computer program of the same name. <code>fastboot boot img</code> sends an image into RAM and starts it once; <code>fastboot flash</code> would write it to storage (this book never does).', ru: 'Протокол поверх USB, на котором говорит загрузчик, и одноимённая программа на компьютере. <code>fastboot boot img</code> отправляет образ в RAM и запускает его один раз; <code>fastboot flash</code> записал бы его в хранилище (в этой книге так не делается).' },
  'boot image': { term: { en: 'boot image', ru: 'boot image' }, en: 'Android\'s container file: a header page, then the kernel, then a ramdisk (a small starter file system). It is what <code>fastboot boot</code> accepts.', ru: 'Контейнер Android: страница заголовка, потом ядро, потом ramdisk (маленькая стартовая файловая система). Именно его принимает <code>fastboot boot</code>.' },
  'device tree': { term: { en: 'device tree', ru: 'дерево устройств' }, en: 'A data file that describes the hardware to the kernel: how much RAM and where, which devices sit at which addresses. Written as text (<code>.dts</code>), compiled to binary (<code>.dtb</code>) by the tool <code>dtc</code>.', ru: 'Файл с данными, который описывает ядру железо: сколько RAM и где, какие устройства по каким адресам. Пишется текстом (<code>.dts</code>), компилируется в двоичный вид (<code>.dtb</code>) утилитой <code>dtc</code>.' },
  'soc': { term: { en: 'SoC', ru: 'SoC' }, en: '“System on a chip”: CPU cores, display engine, modem and more on one chip. Here it is the Qualcomm Snapdragon 835, MSM8998.', ru: 'System on a chip, «система на кристалле»: ядра процессора, движок дисплея, модем и многое другое на одном чипе. Здесь это Qualcomm Snapdragon 835, MSM8998.' },
  'uefi': { term: { en: 'UEFI', ru: 'UEFI' }, en: 'Unified Extensible Firmware Interface: a standard firmware environment, the one PCs use. Qualcomm\'s bootloader here is a UEFI application.', ru: 'Unified Extensible Firmware Interface: стандартная среда прошивки, которая используется и на ПК. Загрузчик Qualcomm здесь — UEFI-приложение.' },
  'flat binary': { term: { en: 'flat binary', ru: 'плоский бинарник' }, en: 'Just the bytes exactly as they must lie in memory, nothing else. The CPU can execute these; it cannot execute an ELF file. Linux calls the arm64 flat kernel an <code>Image</code>.', ru: 'Только байты ровно в том виде, в каком они должны лежать в памяти, больше ничего. Процессор может их выполнить; ELF-файл он выполнить не может. Плоское ядро arm64 в Linux называется <code>Image</code>.' },
  'exception level': { term: { en: 'exception level (EL)', ru: 'уровень исключений (EL)' }, en: 'The CPU\'s privilege level. EL0 = apps, EL1 = kernel, EL2 = hypervisor, EL3 = secure firmware. The higher the number, the more the code may do.', ru: 'Уровень привилегий процессора. EL0 — приложения, EL1 — ядро, EL2 — гипервизор, EL3 — защищённая прошивка. Чем больше номер, тем больше позволено коду.' },
  'interrupt': { term: { en: 'interrupt', ru: 'прерывание' }, en: 'A signal from hardware (a timer, a button) that makes the CPU drop what it does and run a handler.', ru: 'Сигнал от железа (таймера, кнопки), который заставляет процессор бросить текущее дело и выполнить обработчик.' },
  'bss': { term: { en: '.bss', ru: '.bss' }, en: 'The part of a program for global variables that start at zero. Its zeros are not stored in the file, so the kernel must clear that memory itself.', ru: 'Часть программы для глобальных переменных, которые начинаются с нуля. Нули не хранятся в файле, поэтому ядро должно само очистить эту память.' },
  'mmu': { term: { en: 'MMU', ru: 'MMU' }, en: 'Memory management unit: hardware that translates the addresses programs use into physical ones and enforces which program may touch what. Off in chapters 0 and 1.', ru: 'Memory management unit, блок управления памятью: железо, которое переводит адреса, которыми пользуются программы, в физические и следит, какой программе что можно трогать. В главах 0 и 1 выключен.' },
  'linker script': { term: { en: 'linker script', ru: 'скрипт линкера' }, en: 'Instructions for the linker (the tool that glues compiled pieces into one program) about which piece goes at which address.', ru: 'Инструкции для линкера (утилиты, которая склеивает скомпилированные куски в одну программу): какой кусок по какому адресу.' },
  'exception': { term: { en: 'exception', ru: 'исключение' }, en: 'Any event that makes the CPU leave its normal flow: a fault (a bad memory access, an unknown instruction), an interrupt, a system call.', ru: 'Любое событие, которое уводит процессор с обычного пути: сбой (плохой доступ к памяти, неизвестная инструкция), прерывание, системный вызов.' },
  'exception vector': { term: { en: 'exception vector', ru: 'вектор исключения' }, en: 'An entry in the table of exception handlers. ARM\'s table has 16 entries of 128 bytes; the CPU picks one by the kind of exception and where it came from. Register <code>VBAR_EL1</code> holds the table\'s address.', ru: 'Запись в таблице обработчиков исключений. В таблице ARM 16 записей по 128 байт; процессор выбирает запись по виду исключения и по тому, откуда оно пришло. Адрес таблицы хранит регистр <code>VBAR_EL1</code>.' },
  'no_std': { term: { en: 'no_std', ru: 'no_std' }, en: '“No standard library”. Rust\'s <code>std</code> needs an OS for files, threads and heap memory; a kernel is the OS, so it uses only <code>core</code>: types, traits, arithmetic, formatting, no I/O.', ru: '«Без стандартной библиотеки». Библиотеке <code>std</code> в Rust нужна ОС для файлов, потоков и кучи; ядро само и есть ОС, поэтому пользуется только <code>core</code>: типы, трейты, арифметика, форматирование, никакого ввода-вывода.' },
  'framebuffer': { term: { en: 'framebuffer', ru: 'фреймбуфер' }, en: 'A block of memory holding one picture, pixel by pixel, row by row. The display hardware reads it. Here it is at <code>0x9D400000</code>, left there by the bootloader.', ru: 'Блок памяти с одной картинкой, пиксель за пикселем, строка за строкой. Железо дисплея его читает. Здесь он лежит по адресу <code>0x9D400000</code>, его оставил загрузчик.' },
  'stride': { term: { en: 'stride', ru: 'stride (шаг строки)' }, en: 'Bytes from the start of one row of pixels to the start of the next. It can be larger than width × bytes per pixel. Here it is exactly 1080 × 4 = 4320.', ru: 'Сколько байт от начала одной строки пикселей до начала следующей. Может быть больше, чем ширина × байт на пиксель. Здесь ровно 1080 × 4 = 4320.' },
  'a8r8g8b8': { term: { en: 'a8r8g8b8', ru: 'a8r8g8b8' }, en: 'A pixel format: 4 bytes, alpha (opacity), red, green, blue, as one 32-bit word <code>0xAARRGGBB</code>. In memory the lowest byte comes first, so the bytes are B, G, R, A.', ru: 'Формат пикселя: 4 байта, альфа (непрозрачность), красный, зелёный, синий, как одно 32-битное слово <code>0xAARRGGBB</code>. В памяти младший байт идёт первым, так что байты лежат как B, G, R, A.' },
  'mmio': { term: { en: 'MMIO', ru: 'MMIO' }, en: 'Memory-mapped I/O: a hardware control that appears at a memory address. Reading or writing that address talks to the device. Such an address is a <b>register</b> of the device.', ru: 'Memory-mapped I/O, ввод-вывод, отображённый на память: управление устройством через адрес в памяти. Чтение или запись по этому адресу — разговор с устройством. Такой адрес называют <b>регистром</b> устройства.' },
  'volatile': { term: { en: 'volatile', ru: 'volatile' }, en: 'A read or write the compiler must perform exactly as written: never skip, merge or reorder it. Ordinary memory writes can be optimised away when nobody reads them back; hardware writes must not be.', ru: 'Чтение или запись, которую компилятор обязан выполнить ровно как написано: не пропускать, не склеивать, не переставлять. Обычную запись в память, которую никто не читает обратно, можно выоптимизировать; запись в железо — нельзя.' },
  'command-mode panel': { term: { en: 'command-mode panel', ru: 'панель командного режима' }, en: 'A display with its own frame memory: it changes only when the host sends it a frame. (A “video-mode” panel is instead streamed continuously.) The OnePlus 5\'s Samsung S6E3FA5 is one.', ru: 'Дисплей с собственной памятью кадра: картинка меняется, только когда хост присылает кадр. (Панель «видеорежима», наоборот, получает непрерывный поток.) Samsung S6E3FA5 в OnePlus 5 — такая.' },
  'display engine': { term: { en: 'display engine (MDSS / DPU)', ru: 'движок дисплея (MDSS / DPU)' }, en: 'Qualcomm\'s hardware that reads framebuffers from RAM, composes them and sends frames to the panel over [[DSI]]. Its registers start at <code>0x0C901000</code>. MDSS stands for Mobile Display SubSystem, DPU for Display Processing Unit.', ru: 'Железо Qualcomm, которое читает фреймбуферы из RAM, складывает их и отправляет кадры на панель по [[DSI]]. Его регистры начинаются с <code>0x0C901000</code>. MDSS — Mobile Display SubSystem, DPU — Display Processing Unit.' },
  'dsi': { term: { en: 'DSI', ru: 'DSI' }, en: 'Display Serial Interface: the fast serial link between the display engine and the panel.', ru: 'Display Serial Interface: быстрая последовательная линия между движком дисплея и панелью.' },
  'ping-pong block': { term: { en: 'ping-pong block', ru: 'блок ping-pong' }, en: 'The last stage of the display engine before the panel link. Its <code>AUTOREFRESH_CONFIG</code> register can make it re-send frames by itself: bit 31 = on, the low 16 bits = how many vsyncs between frames.', ru: 'Последняя стадия движка дисплея перед линией к панели. Его регистр <code>AUTOREFRESH_CONFIG</code> может заставить его отправлять кадры самостоятельно: бит 31 — включено, младшие 16 бит — через сколько vsync слать кадр.' },
  'kick-off': { term: { en: 'kick-off', ru: 'пинок (kick-off)' }, en: 'Writing 1 to a control path\'s <code>START</code> register: “send one frame now”.', ru: 'Запись 1 в регистр <code>START</code> пути управления: «отправь один кадр сейчас».' },
  'vsync': { term: { en: 'vsync', ru: 'vsync' }, en: 'Vertical sync: the moment a display starts a new picture, about 60 times a second.', ru: 'Вертикальная синхронизация: момент, когда дисплей начинает новую картинку, примерно 60 раз в секунду.' },
  'watchdog': { term: { en: 'watchdog', ru: 'сторожевой таймер (watchdog)' }, en: 'A hardware timer that resets the phone unless software “pets” it regularly. It saves a hung system; running, it would also reset a kernel that never pets it.', ru: 'Аппаратный таймер, который перезагружает телефон, если программа регулярно его не «гладит». Он спасает зависшую систему; включённый, он перезагрузил бы и ядро, которое его не гладит.' },
  'hal': { term: { en: 'HAL', ru: 'HAL' }, en: 'Hardware-abstraction layer: the traits between drivers and the rest of the OS. In this workspace it is the crate <code>hal</code>, which depends on nothing.', ru: 'Hardware abstraction layer, уровень абстракции железа: трейты между драйверами и остальной ОС. В этом workspace это крейт <code>hal</code>, который ни от чего не зависит.' },
  'physical address': { term: { en: 'physical address', ru: 'физический адрес' }, en: 'The real location on the chip\'s memory bus. With the MMU off, every address the code uses is physical.', ru: 'Настоящее место на шине памяти чипа. Пока MMU выключен, каждый адрес, которым пользуется код, физический.' },
  'unaligned access': { term: { en: 'unaligned access', ru: 'невыровненный доступ' }, en: 'Reading or writing N bytes at an address that is not a multiple of N, say 4 bytes at an odd address. With the MMU off it faults, so the kernel is built with <code>+strict-align</code>.', ru: 'Чтение или запись N байт по адресу, который не делится на N, например 4 байта по нечётному адресу. С выключенным MMU это сбой, поэтому ядро собирается с <code>+strict-align</code>.' },
  'adb': { term: { en: 'adb', ru: 'adb' }, en: 'Android Debug Bridge: a computer program that talks to a running Android over USB, for example to run a shell command on the phone.', ru: 'Android Debug Bridge: программа на компьютере, которая говорит с работающим Android по USB, например запускает на телефоне команду в шелле.' },
  'uart': { term: { en: 'UART', ru: 'UART' }, en: 'Universal asynchronous receiver-transmitter: the simplest serial port, two wires, bytes sent one bit at a time. On a PC it is the classic “COM port”; most boards have one for debugging.', ru: 'Universal asynchronous receiver-transmitter: самый простой последовательный порт, два провода, байты идут по одному биту. На ПК это классический «COM-порт»; на большинстве плат он есть для отладки.' },
  'pstore': { term: { en: 'pstore', ru: 'pstore' }, en: '“Persistent store”: a Linux feature that shows, as files in <code>/sys/fs/pstore</code>, what the previous boot left behind (its last console lines, crash reports).', ru: '«Persistent store», постоянное хранилище: механизм Linux, который показывает файлами в <code>/sys/fs/pstore</code>, что оставила предыдущая загрузка (последние строки консоли, отчёты о падениях).' },
  'ramoops': { term: { en: 'ramoops', ru: 'ramoops' }, en: 'The pstore backend that keeps those records in a reserved piece of ordinary RAM: 2 MB at <code>0xAC000000</code> on this phone. The name is “RAM” + “oops”, Linux slang for a kernel crash.', ru: 'Вариант pstore, который хранит эти записи в зарезервированном куске обычной RAM: 2 МБ по адресу <code>0xAC000000</code> на этом телефоне. Название — «RAM» + «oops», так на жаргоне Linux называют падение ядра.' },
  'dmesg': { term: { en: 'dmesg', ru: 'dmesg' }, en: 'The Linux kernel\'s own log, readable from a shell on the phone.', ru: 'Собственный журнал ядра Linux, его можно прочитать из шелла на телефоне.' },
  'root': { term: { en: 'root', ru: 'root' }, en: 'The all-powerful user on Android. Many files in <code>/sys</code> and <code>/proc</code> are readable only by root; this phone is rooted with Magisk, so <code>su -c</code> runs a command as root.', ru: 'Всемогущий пользователь в Android. Многие файлы в <code>/sys</code> и <code>/proc</code> может читать только root; этот телефон рутован через Magisk, поэтому <code>su -c</code> запускает команду от root.' },
  'smc': { term: { en: 'smc', ru: 'smc' }, en: '“Secure monitor call”: an instruction that jumps from the kernel down into the EL3 firmware, which does the work and returns. A system call, but downward.', ru: '«Secure monitor call»: инструкция, которая прыгает из ядра вниз, в прошивку EL3; та делает работу и возвращается. Системный вызов, только вниз.' },
  'psci': { term: { en: 'PSCI', ru: 'PSCI' }, en: 'Power State Coordination Interface: Arm\'s standard list of power requests an OS can make (“switch CPU 2 on”, “power off”, “restart”). The number of the request goes in <code>x0</code>.', ru: 'Power State Coordination Interface: стандартный список запросов питания от Arm, которые может делать ОС («включи CPU 2», «выключи питание», «перезагрузи»). Номер запроса кладут в <code>x0</code>.' },
  'secure monitor': { term: { en: 'secure monitor', ru: 'монитор безопасности (secure monitor)' }, en: 'The firmware at EL3, the most privileged level of an ARM CPU. It guards the secure world (TrustZone) and handles power for the whole chip.', ru: 'Прошивка на EL3, самом привилегированном уровне процессора ARM. Она охраняет защищённый мир (TrustZone) и управляет питанием всего чипа.' },
  'counter': { term: { en: 'CPU counter', ru: 'счётчик процессора' }, en: 'A clock built into every arm64 CPU: <code>CNTPCT_EL0</code> counts ticks from power-on, <code>CNTFRQ_EL0</code> says how many ticks make a second (19 200 000 on this phone).', ru: 'Часы, встроенные в каждый процессор arm64: <code>CNTPCT_EL0</code> считает такты с включения, <code>CNTFRQ_EL0</code> говорит, сколько тактов в секунде (19 200 000 на этом телефоне).' },
  'boot rom': { term: { en: 'boot ROM', ru: 'boot ROM' }, en: 'Code burned into the chip at the factory; the first thing the CPU runs at power-on. It cannot be changed. It loads the next boot stage from storage and checks its signature.', ru: 'Код, зашитый в чип на заводе; его процессор выполняет первым после включения. Изменить его нельзя. Он загружает следующую стадию запуска из хранилища и проверяет её подпись.' },
  'partition': { term: { en: 'partition', ru: 'раздел' }, en: 'A named piece of the phone\'s storage: <code>boot</code> holds the kernel, <code>abl</code> the bootloader, <code>system</code> Android\'s programs. <code>fastboot flash</code> writes a whole partition.', ru: 'Именованный кусок хранилища телефона: в <code>boot</code> лежит ядро, в <code>abl</code> — загрузчик, в <code>system</code> — программы Android. <code>fastboot flash</code> переписывает раздел целиком.' },
  'hypervisor': { term: { en: 'hypervisor', ru: 'гипервизор' }, en: 'A program at [[exception level|EL2]], above the kernel, that can run several kernels side by side and decides what each may touch. On this phone Qualcomm\'s hypervisor stays in memory and lets the kernel\'s calls to the firmware through.', ru: 'Программа на [[exception level|EL2]], над ядром, которая может запускать несколько ядер рядом и решает, что каждому можно трогать. На этом телефоне гипервизор Qualcomm остаётся в памяти и пропускает вызовы ядра к прошивке.' },
});
Course.autoterm([
  [{ en: /\bkernel\b/i, ru: /(?<!\p{L})ядр[оауе]м?(?!\p{L})/iu }, 'kernel'],
  [{ en: /\bbootloader\b/i, ru: /загрузчик\p{L}*/iu }, 'bootloader'],
  [{ en: /\bABL\b/, ru: /\bABL\b/ }, 'abl'],
  [{ en: /\bfastboot\b/, ru: /\bfastboot\b/ }, 'fastboot'],
  [{ en: /\bboot image\b/i, ru: /\bboot image\b/i }, 'boot image'],
  [{ en: /\bdevice tree\b/i, ru: /дерев\p{L}* устройств/iu }, 'device tree'],
  [{ en: /\bUEFI\b/, ru: /\bUEFI\b/ }, 'uefi'],
  [{ en: /\bflat binary\b/i, ru: /плоск\p{L}* бинарник\p{L}*/iu }, 'flat binary'],
  [{ en: /\bexception level\b/i, ru: /уровн\p{L}* исключений/iu }, 'exception level'],
  [{ en: /\binterrupts?\b/i, ru: /прерывани\p{L}*/iu }, 'interrupt'],
  [{ en: /\bMMU\b/, ru: /\bMMU\b/ }, 'mmu'],
  [{ en: /\blinker script\b/i, ru: /скрипт\p{L}* линкера/iu }, 'linker script'],
  [{ en: /\bboot ROM\b/, ru: /\bboot ROM\b/ }, 'boot rom'],
  [{ en: /\bpartitions?\b/i, ru: /(?<!\p{L})раздел(?:а|е|ы|ов|ом|ах)?(?!\p{L})/iu }, 'partition'],
  [{ en: /\bhypervisor\b/i, ru: /гипервизор\p{L}*/iu }, 'hypervisor'],
  [{ en: /\bexception vectors?\b/i, ru: /вектор\p{L}* исключени\p{L}*/iu }, 'exception vector'],
  [{ en: /\bframebuffer\b/i, ru: /фреймбуфер\p{L}*/iu }, 'framebuffer'],
  [{ en: /\bstride\b/i, ru: /\bstride\b/i }, 'stride'],
  [{ en: /\bMMIO\b/, ru: /\bMMIO\b/ }, 'mmio'],
  [{ en: /\bcommand mode\b/i, ru: /командн\p{L}* режим\p{L}*/iu }, 'command-mode panel'],
  [{ en: /\bdisplay engine\b/i, ru: /движ\p{L}* дисплея/iu }, 'display engine'],
  [{ en: /\bping-pong block\b/i, ru: /блок\p{L}* ping-pong/iu }, 'ping-pong block'],
  [{ en: /\bwatchdog\b/i, ru: /сторожев\p{L}* таймер\p{L}*/iu }, 'watchdog'],
  [{ en: /\bphysical address(?:es)?\b/i, ru: /физическ\p{L}* адрес\p{L}*/iu }, 'physical address'],
  [{ en: /\bunaligned access\b/i, ru: /невыровненн\p{L}* доступ\p{L}*/iu }, 'unaligned access'],
  [{ en: /\badb\b/, ru: /\badb\b/ }, 'adb'],
  [{ en: /\bUART\b/, ru: /\bUART\b/ }, 'uart'],
  [{ en: /\bpstore\b/, ru: /\bpstore\b/ }, 'pstore'],
  [{ en: /\bramoops\b/, ru: /\bramoops\b/ }, 'ramoops'],
  [{ en: /\bdmesg\b/, ru: /\bdmesg\b/ }, 'dmesg'],
  [{ en: /\bPSCI\b/, ru: /\bPSCI\b/ }, 'psci'],
  [{ en: /\bsecure monitor\b/i, ru: /монитор\p{L}* безопасности/iu }, 'secure monitor'],
  [{ en: /\bvsync\b/i, ru: /\bvsync\b/i }, 'vsync'],
  [{ en: /\bDSI\b/, ru: /\bDSI\b/ }, 'dsi'],
  [{ en: /\broot\b/, ru: /\broot\b/ }, 'root'],
  [{ en: /\bcounter\b/i, ru: /счётчик\p{L}*/iu }, 'counter'],
]);

Course.kit = Course.kit || {};
const TEAL = 'rgb(0, 56, 72)', ZERO = 'rgb(24, 80, 96)', ONE = 'rgb(224, 224, 224)';
Course.kit.TEAL = TEAL;
/** The workspace's crate map (engine kit depMap): nodes [{ k, x (0..1), y (0..1), name, mac, isNew }] (mac: a crate that runs on the Mac), edges [[from, to, dashed]]. */
Course.kit.crateMap = (el, api, nodes, edges, info) => api.kit.depMap(el, api, nodes.map(n => Object.assign({}, n, { muted: n.mac })), edges, info);

/** The phone's physical memory as a list of regions, low addresses on top: rows [{ a, z, name, kind: io | ram | ours | abl | fb | log, what, isNew } | { gap: true, name }]. Regions marked isNew get a magenta outline. */
Course.kit.memMap = (el, api, R) => api.kit.addressMap(el, api, R, {
  kinds: a => ({ io: { color: a.css('--mute') }, ram: { color: a.css('--line'), alpha: 0.9 }, ours: { color: a.css('--accent') }, abl: { color: a.mix(a.css('--accent'), a.css('--bg'), 0.45) }, fb: { color: a.mix(a.css('--accent'), a.css('--ink'), 0.3) }, log: { color: a.css('--mute') } }),
});

/** Regions of physical memory that both chapters show; `kernelEnd` and `stackTop` come from the chapter's image_size. */
Course.kit.memRows = (kernelEnd, stackTop, kernelWhat) => [
  { a: 0x0C901000, name: { en: 'display engine registers', ru: 'регистры движка дисплея' }, kind: 'io', what: { en: 'MMIO, not memory: reading and writing here talks to the display engine. Ping-pong 0\'s <code>AUTOREFRESH_CONFIG</code> is at <code>0x0C971030</code>.', ru: 'MMIO, не память: чтение и запись здесь — разговор с движком дисплея. <code>AUTOREFRESH_CONFIG</code> блока ping-pong 0 — по адресу <code>0x0C971030</code>.' } },
  { a: 0x17817000, name: { en: 'watchdog registers', ru: 'регистры watchdog' }, kind: 'io', what: { en: 'MMIO: the application processors\' watchdog. Its enable register is at <code>0x17817008</code>.', ru: 'MMIO: сторожевой таймер прикладных процессоров. Его регистр включения — <code>0x17817008</code>.' } },
  { gap: true },
  { a: 0x80000000, z: 0x80080000, name: { en: 'start of RAM', ru: 'начало RAM' }, kind: 'ram', what: { en: 'The first 512 KB of RAM, the gap that <code>text_offset = 0x80000</code> in the kernel header asks for.', ru: 'Первые 512 КБ RAM — промежуток, который просит <code>text_offset = 0x80000</code> в заголовке ядра.' } },
  { a: 0x80080000, z: kernelEnd, name: { en: 'kernel: code and data', ru: 'ядро: код и данные' }, kind: 'ours', what: kernelWhat },
  { a: kernelEnd, z: stackTop, name: { en: 'kernel stack', ru: 'стек ядра' }, kind: 'ours', what: { en: `64 KB, growing downwards from <code>0x${stackTop.toString(16).toUpperCase()}</code>.`, ru: `64 КБ, растёт вниз от <code>0x${stackTop.toString(16).toUpperCase()}</code>.` } },
  { a: stackTop, z: 0x83200000, name: { en: 'free', ru: 'свободно' }, kind: 'ram', what: { en: 'Room for the kernel to grow, up to the device tree.', ru: 'Место, куда ядро может расти, вплоть до дерева устройств.' } },
  { a: 0x83200000, z: 0x83400000, name: { en: 'device tree (x0)', ru: 'дерево устройств (x0)' }, kind: 'abl', what: { en: 'ABL fills in <code>/chosen</code> and <code>/memory</code> and passes this address in <code>x0</code>. The ramdisk follows 2 MB later.', ru: 'ABL заполняет <code>/chosen</code> и <code>/memory</code> и передаёт этот адрес в <code>x0</code>. Через 2 МБ за ним идёт ramdisk.' } },
  { a: 0x83400000, name: { en: 'ramdisk', ru: 'ramdisk' }, kind: 'abl', what: { en: '16 zero bytes: the boot image must have a ramdisk, and this kernel does not use it.', ru: '16 нулевых байт: в boot image ramdisk обязан быть, а этому ядру он не нужен.' } },
  { gap: true },
  { a: 0x9D400000, z: 0x9F800000, name: { en: 'framebuffer', ru: 'фреймбуфер' }, kind: 'fb', what: { en: '1080 × 1920 × 4 = 8 294 400 bytes of pixels at the start of a 36 MB reserved region. ABL leaves it on; the display engine reads it straight from RAM.', ru: '1080 × 1920 × 4 = 8 294 400 байт пикселей в начале зарезервированной области 36 МБ. ABL оставляет её включённой; движок дисплея читает её прямо из RAM.' } },
];

Course.hero = (el, api) => {
  const ROWS = [
    [1, { en: 'exception level', ru: 'уровень исключений' }, { en: 'EL1, the kernel level', ru: 'EL1, уровень ядра' }],
    [0x83200000, { en: 'device tree (x0)', ru: 'дерево устройств (x0)' }, { en: 'where the bootloader put it', ru: 'куда его положил загрузчик' }],
    [0x80000001, { en: 'ping-pong 0 autorefresh', ru: 'автообновление ping-pong 0' }, { en: 'on: a frame every vsync', ru: 'включено: кадр на каждый vsync' }],
    [0, { en: 'ping-pong 1 autorefresh', ru: 'автообновление ping-pong 1' }, { en: 'unused', ru: 'не используется' }],
    [0, { en: 'ping-pong 2 autorefresh', ru: 'автообновление ping-pong 2' }, { en: 'unused', ru: 'не используется' }],
    [0, { en: 'ping-pong 3 autorefresh', ru: 'автообновление ping-pong 3' }, { en: 'unused', ru: 'не используется' }],
    [0, { en: 'watchdog enable', ru: 'включение watchdog' }, { en: 'off: no surprise reset', ru: 'выключен: внезапной перезагрузки не будет' }],
  ].map(([v, n, m]) => [v, api.L(n), api.L(m)]);
  const tip = '';
  api.fig(el, (g, W, H, f) => {
    const wide = W >= 700;
    const sw = wide ? Math.min(W * 0.56, 620) : W;
    const pad = wide ? 26 : 14;
    const u = (sw - 2 * pad) / 920;
    const cell = 24 * u, rowH = 64 * u;
    const top = 26;
    const sh = top * 2 + rowH * 6 + cell;
    g.beginPath(); g.roundRect(0, 0, sw, sh, 10); g.fillStyle = TEAL; g.fill();
    const p = f.at;
    let hot = -1;
    ROWS.forEach((r, i) => { const y = top + i * rowH; if (api.inRect(p, 0, y - rowH * 0.2, sw, rowH)) hot = i; });
    ROWS.forEach(([v], i) => {
      const k = f.anim('r' + i, hot === i ? 1 : 0);
      const y = top + i * rowH - 2 * k;
      for (let b = 0; b < 32; b++) {
        const bit = (v >>> (31 - b)) & 1;
        const x = pad + b * 28 * u + Math.floor(b / 8) * 8 * u;
        g.fillStyle = bit ? ONE : api.mix(ZERO, 'rgb(60, 120, 140)', 0.6 * k);
        g.fillRect(x, y, cell, cell);
      }
      if (k > 0.01) { g.strokeStyle = api.alpha(api.css('--hot'), 0.9 * k); g.lineWidth = 2; g.beginPath(); g.roundRect(pad - 6, y - 6, 920 * u + 12, cell + 12, 6); g.stroke(); }
    });
    if (wide) {
      const lx = sw + 28;
      ROWS.forEach(([v, name], i) => {
        const k = f.anim('l' + i, hot === i ? 1 : 0);
        const y = top + i * rowH + cell / 2;
        api.mono(g, api.hex(v), lx, y, api.mix(api.css('--mute'), api.css('--hot'), k), 'left', 12.5, 600);
        api.text(g, `${i + 1} · ${name}`, lx + 96, y, api.mix(api.css('--mute'), api.css('--ink'), k), 'left', 13, k > 0.5 ? 600 : 500);
      });
      const by = sh + 22;
      if (hot >= 0) api.text(g, `${hot + 1} · ${ROWS[hot][1]}: ${ROWS[hot][2]}`, 2, by, api.css('--ink'), 'left', 13.5, 500);
      else api.text(g, tip, 2, by, api.css('--mute'), 'left', 13, 400);
    } else {
      const y = sh + 22;
      if (hot >= 0) {
        const [v, name, meaning] = ROWS[hot];
        api.text(g, `${hot + 1} · ${name}`, 4, y, api.css('--ink'), 'left', 13, 600);
        api.mono(g, api.hex(v), 4, y + 20, api.css('--hot'), 'left', 13, 600);
        api.text(g, meaning, 4 + api.measure(g, api.hex(v), 13, 600, true) + 10, y + 20, api.css('--ink'), 'left', 12.5, 400);
      } else api.text(g, tip, 4, y, api.css('--mute'), 'left', 13, 400);
    }
  }, { height: 300 });
  el.append(api.h('p', 'hero-cap', api.L({ en: 'The first screen of the kernel on the phone, redrawn: seven numbers, each a row of 32 squares, lit = 1.', ru: 'Первый экран ядра на телефоне, перерисованный: семь чисел, каждое — строка из 32 квадратиков, светлый = 1.' })));
};

const HEADER = [0x10, 0x00, 0x00, 0x14, 0, 0, 0, 0, 0, 0, 0x08, 0, 0, 0, 0, 0, 0xc0, 0x15, 0x01, 0, 0, 0, 0, 0, 0x0a, 0, 0, 0, 0, 0, 0, 0, ...Array(24).fill(0), 0x41, 0x52, 0x4d, 0x64, 0, 0, 0, 0];

Course.lesson({
  id: 'ch0', num: 0, label: '0', minutes: 20,
  part: { en: 'Getting control', ru: 'Получаем управление' },
  title: { en: 'Hello, pixels', ru: 'Привет, пиксели' },
  summary: { en: 'The phone runs 5.5 KB of Rust and assembly instead of Android; the code paints the screen.', ru: 'Телефон запускает 5,5 КБ кода на Rust и ассемблере вместо Android, код закрашивает экран.' },
  blocks: [
    { type: 'lead', image: '000-first-boot.png', alt: { en: 'The phone showing a blue screen with seven rows of 32 squares', ru: 'Телефон с синим экраном и семью строками по 32 квадратика' }, html: {
      en: '<p>An old OnePlus 5 has been sitting unused at home. I\'m a backend developer, not a hardware person, and I have never dealt with phones, Android internals, kernels or Rust before. I want to understand how an operating system works, so I am writing a tiny OS and trying it on this phone.</p><p>The photo is the first result: <b>5 568 bytes</b> of Rust and assembly, run by the phone instead of Android. The code paints the screen and shows seven numbers as rows of 32 squares, lit for 1 and dark for 0.</p>',
      ru: '<p>У меня без дела лежит старый OnePlus 5. Я бэкендер, а не железячник: с телефонами, внутренностями Android, ядрами и Rust раньше дела не имел. Хочется понять, как устроена операционная система, поэтому пишу небольшую ОС и пробую запускать её на этом телефоне.</p><p>На фото первый результат: <b>5 568 байт</b> кода на Rust и ассемблере, которые телефон выполнил вместо Android. Код закрашивает экран и выводит семь чисел строками по 32 квадратика: светлый — единица, тёмный — ноль.</p>',
    } },
    { type: 'text', html: {
      en: '<p>Android has two layers. At the bottom is the kernel, Linux: the program that controls the CPU, the memory and the devices. Android\'s own programs, system services and apps run above it. They ask the kernel for whatever they need from the hardware. “Another OS” here means code that takes the kernel\'s place: while it runs, Android is not running.</p><p>To get a visible result, three things are needed: an image the bootloader accepts, code inside it, and a way to display the output. The screen is the easiest way: the bootloader leaves it on.</p><p>Nothing is written to the phone\'s storage along the way: the image sits only in RAM, and a long press on power brings Android back.</p>',
      ru: '<p>В Android два слоя. Внизу ядро, Linux: программа, которая распоряжается процессором, памятью и устройствами. Над ним работают программы самого Android, системные службы и приложения. К железу они обращаются через ядро. «Другая ОС» здесь означает код, который встаёт на место ядра: пока он работает, Android не запущен.</p><p>Чтобы что-то увидеть, нужен образ, который примет загрузчик, код внутри него и способ показать результат. Проще всего показать его на экране: загрузчик оставляет экран включённым.</p><p>В хранилище телефона при этом ничего не пишется: образ лежит только в RAM, и долгое нажатие на кнопку питания возвращает Android.</p>',
    } },

    { type: 'h', id: 'startup', text: { en: 'A phone starts through a chain of small programs', ru: 'Телефон запускается цепочкой маленьких программ' } },
    { type: 'text', html: {
      en: '<p>When the power button is pressed, the CPU starts running code from a small ROM inside the chip, the boot ROM. It was written at the factory and cannot be changed. Its job is to read the next program from the phone\'s storage, check its signature (proof that the vendor made it) and jump to it. That program, XBL on Qualcomm chips, starts the RAM, loads the next stages and jumps again.</p><p>There are several reasons to split this work across programs:</p><ul><li>The boot ROM cannot be updated, so a bug in it stays forever. That is why it does as little as possible.</li><li>At power-on the RAM does not work yet: DRAM has to be configured first. Until then there are only a few hundred KB of memory inside the chip. XBL fits there and starts the RAM, and only then can something big be loaded: a bootloader with USB and the screen, then a kernel of tens of MB.</li><li>The stages are written and updated by different companies: Qualcomm writes the chip startup and the firmware, OnePlus the bootloader, Google and OnePlus the kernel and Android. Each stage lies in its own partition, and an update replaces only that one.</li><li>Each stage checks the signature of the next, starting from a key built into the chip. Unlocking turns off only the last check, bootloader → kernel. So an unsigned kernel runs, but an unsigned bootloader would not.</li><li>Some stages stay in memory after the start: the secure firmware and the hypervisor serve the kernel (restart, power, TrustZone).</li></ul><p>The last stage is the bootloader, the program that starts a kernel. It reads the kernel from the <code>boot</code> partition, a named piece of the phone\'s storage, copies it into RAM and jumps to its first instruction. From then on the kernel is in charge, and the bootloader never runs again until the next restart.</p>',
      ru: '<p>После нажатия кнопки питания процессор начинает выполнять код из маленького ПЗУ внутри чипа, boot ROM. Этот код записан на заводе, изменить его нельзя. Он должен прочитать из хранилища телефона следующую программу, проверить её подпись (подтверждение того, что программу сделал производитель) и прыгнуть в неё. На чипах Qualcomm эта программа называется XBL: она запускает RAM, загружает следующие стадии и прыгает дальше.</p><p>Одной программой тут не обойтись, причин несколько:</p><ul><li>Boot ROM нельзя обновить, ошибка в нём останется навсегда. Поэтому он делает как можно меньше.</li><li>При включении RAM ещё не работает: DRAM сначала надо настроить. До этого есть только несколько сотен КБ памяти внутри чипа. XBL туда помещается и запускает RAM, и только после этого можно загрузить что-то большое: загрузчик с USB и экраном, потом ядро на десятки МБ.</li><li>Стадии пишут и обновляют разные компании: Qualcomm — запуск чипа и прошивку, OnePlus — загрузчик, Google и OnePlus — ядро и Android. Каждая стадия лежит в своём разделе, и обновление заменяет только её.</li><li>Каждая стадия проверяет подпись следующей, а начинается цепочка с ключа, зашитого в чип. Разблокировка отключает только последнюю проверку: загрузчик → ядро. Поэтому неподписанное ядро запускается, а неподписанный загрузчик — нет.</li><li>Часть стадий остаётся в памяти после старта: защищённая прошивка и гипервизор обслуживают ядро (перезагрузка, питание, TrustZone).</li></ul><p>Последняя стадия — загрузчик, программа, которая запускает ядро. Он читает ядро из раздела <code>boot</code> (раздел — это кусок хранилища телефона со своим именем), копирует его в RAM и прыгает на первую инструкцию. Дальше всем распоряжается ядро, а загрузчик до следующей перезагрузки больше не выполняется.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'The boot chain', ru: 'Цепочка загрузки' },
      caption: { en: 'Each stage loads the next one and jumps to it. A home-made kernel takes the place of Linux; Android\'s programs never start.', ru: 'Каждая стадия загружает следующую и прыгает в неё. Самодельное ядро встаёт на место Linux; программы Android не запускаются.' },
      setup(el, api) {
        const S = [
          { n: 'boot ROM', w: { en: 'inside the chip', ru: 'внутри чипа' }, what: { en: 'Factory code that cannot be changed. Loads XBL from storage and checks its signature.', ru: 'Заводской код, который нельзя изменить. Загружает XBL из хранилища и проверяет его подпись.' } },
          { n: 'XBL', w: { en: 'storage', ru: 'хранилище' }, what: { en: 'Qualcomm\'s first loader from storage. Starts the RAM, loads the secure firmware (it stays at EL3) and the hypervisor (it stays at EL2), then ABL.', ru: 'Первый загрузчик Qualcomm из хранилища. Запускает RAM, загружает защищённую прошивку (она остаётся на EL3) и гипервизор (остаётся на EL2), потом ABL.' } },
          { n: 'ABL', w: { en: 'partition abl', ru: 'раздел abl' }, what: { en: 'The bootloader. Shows the logo, speaks fastboot over USB, unpacks a boot image, puts the kernel in RAM and jumps to it at EL1.', ru: 'Загрузчик. Показывает логотип, говорит по USB на fastboot, распаковывает boot image, кладёт ядро в RAM и прыгает в него на EL1.' } },
          { n: { en: 'kernel', ru: 'ядро' }, w: { en: 'Linux or home-made', ru: 'Linux или самодельное' }, ours: true, what: { en: 'Normally Linux from the <code>boot</code> partition. With <code>fastboot boot</code>, the 5 568 bytes from RAM.', ru: 'Обычно Linux из раздела <code>boot</code>. С <code>fastboot boot</code> — 5 568 байт из RAM.' } },
          { n: 'Android', w: { en: 'apps, EL0', ru: 'приложения, EL0' }, off: true, what: { en: 'Started by Linux. When the kernel replaces Linux, nothing starts here.', ru: 'Их запускает Linux. Когда вместо Linux работает ядро из этой главы, здесь ничего не запускается.' } },
        ];
        api.kit.chain(el, api, S.map(s => ({ name: s.n, note: s.w, what: s.what, ours: s.ours, off: s.off })));
      },
    },
    { type: 'text', html: {
      en: '<p>Two programs from the chain stay in memory after the jump: the secure firmware and Qualcomm\'s hypervisor. They run with more privilege than any kernel. An arm64 CPU has four privilege levels, called exception levels: EL0 for apps, EL1 for a kernel, EL2 for a hypervisor (a program that can run several kernels side by side), EL3 for the secure firmware. Code at one level cannot touch the registers and memory reserved for a higher one. A kernel normally runs at EL1; the first row of squares on the photo shows the level number.</p><p>They stay because the kernel keeps needing them. Restarting the phone, switching CPU cores on and off and putting them to sleep all go through the secure firmware: the kernel asks it with a special instruction, <code>smc</code>. It also holds the keys and fingerprint data, which the kernel never sees. The modem\'s processor and the secure firmware use the same memory chip as the kernel, and their regions are closed to it: the firmware and the hypervisor set these rules before the kernel starts. Nothing can take over their levels: the CPU starts at EL3, and each stage only moves down. Code climbs back up only by calling the level above, and that call is handled by the code already sitting there. So our kernel gets EL1: EL2 and EL3 were taken before it started.</p>',
      ru: '<p>Две программы из цепочки остаются в памяти и после прыжка: защищённая прошивка и гипервизор Qualcomm. Привилегий у них больше, чем у ядра. У процессора arm64 четыре уровня привилегий. Их называют уровнями исключений: EL0 для приложений, EL1 для ядра, EL2 для гипервизора (программы, которая может запускать несколько ядер рядом), EL3 для защищённой прошивки. Код с одного уровня не может трогать регистры и память, отведённые уровню выше. Ядро обычно работает на EL1; номер уровня показывает первая строка квадратиков на фото.</p><p>Они остаются, потому что ядру они нужны всё время. Перезагрузка телефона, включение и выключение ядер процессора, их сон — всё это делает защищённая прошивка: ядро просит её специальной инструкцией <code>smc</code>. Ещё она хранит ключи и данные отпечатков, которых ядро не видит. Процессор модема и защищённая прошивка пользуются той же микросхемой памяти, что и ядро, но их области для ядра закрыты: эти правила прошивка и гипервизор задают ещё до старта ядра. Занять их уровни нельзя: процессор стартует на EL3, и каждая стадия только спускается ниже. Подняться обратно код может только вызовом уровня выше, а этот вызов обрабатывает код, который там уже сидит. Поэтому нашему ядру достаётся EL1: EL2 и EL3 заняты ещё до его старта.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'Who stays in memory, and how the kernel reaches them', ru: 'Кто остаётся в памяти и как ядро до них достаёт' },
      caption: { en: 'More privilege further down. The kernel sends requests down with <code>smc</code>; part of the RAM is closed to it.', ru: 'Чем ниже, тем больше привилегий. Ядро шлёт запросы вниз инструкцией <code>smc</code>; часть RAM для него закрыта.' },
      setup(el, api) {
        const LV = [
          { n: 'EL0', who: { en: 'apps', ru: 'приложения' }, off: true, what: { en: 'Android apps. They ask the kernel for things the same way, one level up, with the <code>svc</code> instruction. The kernel of this chapter starts no apps.', ru: 'Приложения Android. Они просят ядро о чём-то так же, на уровень выше, инструкцией <code>svc</code>. Ядро этой главы приложений не запускает.' } },
          { n: 'EL1', who: { en: 'kernel', ru: 'ядро' }, ours: true, what: { en: 'The kernel. It reads and writes most of the RAM by itself and asks the firmware for what it may not do.', ru: 'Ядро. Большую часть RAM оно читает и пишет само, а о том, что ему нельзя, просит прошивку.' } },
          { n: 'EL2', who: { en: 'hypervisor', ru: 'гипервизор' }, what: { en: 'Qualcomm\'s hypervisor. Before the kernel started, it and the firmware set the rules for which RAM the kernel may touch. After that it is rarely called.', ru: 'Гипервизор Qualcomm. До старта ядра он вместе с прошивкой задал правила, какую RAM ядру можно трогать. После этого к нему обращаются редко.' } },
          { n: 'EL3', who: { en: 'secure firmware', ru: 'защищённая прошивка' }, what: { en: 'Restarts the phone, switches CPU cores on and off, puts them to sleep, keeps the keys and fingerprint data.', ru: 'Перезагружает телефон, включает и выключает ядра процессора, усыпляет их, хранит ключи и данные отпечатков.' } },
        ];
        const RAM = [
          { n: { en: 'open', ru: 'открыто' }, open: true, what: { en: 'Most of the RAM: the kernel\'s code and data, the screen memory. The kernel reads and writes it directly.', ru: 'Большая часть RAM: код и данные ядра, память экрана. Ядро читает и пишет её напрямую.' } },
          { n: { en: 'modem', ru: 'модем' }, what: { en: 'Memory of the modem\'s own processor. Closed to the kernel: its access does not go through.', ru: 'Память собственного процессора модема. Для ядра закрыта: его обращение не проходит.' } },
          { n: { en: 'firmware', ru: 'прошивка' }, what: { en: 'Memory of the secure firmware: its code and keys. Closed to the kernel.', ru: 'Память защищённой прошивки: её код и ключи. Для ядра закрыта.' } },
        ];
        const SMC = { en: 'A request: the kernel puts the function number in register <code>x0</code> and executes <code>smc</code>. The CPU switches to EL3, the firmware does the work, the answer comes back in <code>x0</code>, and the kernel goes on with its next instruction. A restart never comes back.', ru: 'Запрос: ядро кладёт номер функции в регистр <code>x0</code> и выполняет <code>smc</code>. Процессор переключается на EL3, прошивка делает работу, ответ возвращается в <code>x0</code>, и ядро продолжает со следующей инструкции. Перезагрузка не возвращается.' };
        const WALL = { en: 'The chip blocks the kernel\'s access to these regions. The rules were set by the firmware and the hypervisor before the kernel started.', ru: 'Чип не пускает ядро в эти области. Правила задали прошивка и гипервизор ещё до старта ядра.' };
        const out = api.readout(el);
        let shown = '';
        const idle = { en: 'Point at a level, an arrow or a piece of RAM.', ru: 'Наведите на уровень, стрелку или кусок RAM.' };
        api.fig(el, (g, W, H, f) => {
          const narrow = W < 560;
          const top = 10, lh = (H - 20) / 4, bx = 8, bw = W * (narrow ? 0.44 : 0.46);
          const rx = W * (narrow ? 0.74 : 0.76), rw = W - 10 - rx, wx = W * (narrow ? 0.64 : 0.66);
          const seg = [[top + 14, top + 2 * lh - 8], [top + 2 * lh + 2, top + 3 * lh - 4], [top + 3 * lh + 4, H - 10]];
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute'), line = api.css('--line');
          const yOf = i => top + i * lh + lh / 2;
          const sx = bx + bw - (narrow ? 22 : 34);
          const p = f.at;
          let hot = '';
          LV.forEach((l, i) => { if (api.inRect(p, bx, top + i * lh, bw, lh)) hot = 'l' + i; });
          RAM.forEach((r, i) => { if (api.inRect(p, rx, seg[i][0], rw, seg[i][1] - seg[i][0])) hot = 'r' + i; });
          if (api.inRect(p, sx - 14, yOf(1) + 8, 28, yOf(3) - yOf(1) - 16)) hot = 'smc';
          if (api.inRect(p, wx - 10, seg[1][0], 20, seg[2][1] - seg[1][0])) hot = 'wall';
          LV.forEach((l, i) => {
            const y = top + i * lh, k = f.anim('l' + i, hot === 'l' + i ? 1 : 0);
            g.fillStyle = api.mix(api.alpha(l.ours ? acc : mute, l.ours ? 0.16 : 0.05 + i * 0.03), api.alpha(hotc, 0.14), k);
            g.fillRect(bx, y + 2, bw, lh - 4);
            api.mono(g, l.n, bx + 10, y + lh / 2, l.off ? mute : l.ours ? acc : ink, 'left', narrow ? 13 : 15, 700, false);
            api.text(g, api.L(l.who), bx + (narrow ? 46 : 58), y + lh / 2, l.off ? mute : k > 0.5 ? hotc : ink, 'left', narrow ? 11.5 : 13, 500, false);
          });
          const ks = f.anim('smc', hot === 'smc' ? 1 : 0), sc = api.mix(acc, hotc, ks);
          api.arrow(g, [sx, yOf(1) + 10], [sx, yOf(3) - 10], sc, 1.6 + ks);
          api.arrow(g, [sx - 12, yOf(3) - 10], [sx - 12, yOf(1) + 10], api.alpha(sc, 0.7), 1.2, [4, 3]);
          api.mono(g, 'smc', sx + 7, yOf(2), sc, 'left', 12, 700, true);
          RAM.forEach((r, i) => {
            const [y0, y1] = seg[i], k = f.anim('r' + i, hot === 'r' + i ? 1 : 0);
            g.save(); g.beginPath(); g.rect(rx, y0, rw, y1 - y0);
            g.fillStyle = r.open ? api.alpha(acc, 0.14) : api.alpha(mute, 0.08); g.fill(); g.clip();
            if (!r.open) { g.strokeStyle = api.alpha(mute, 0.35); g.lineWidth = 1; for (let d = -H; d < rw + H; d += 8) { g.beginPath(); g.moveTo(rx + d, y0); g.lineTo(rx + d + (y1 - y0), y1); g.stroke(); } }
            g.restore();
            g.strokeStyle = api.mix(r.open ? acc : line, hotc, k); g.lineWidth = 1.3; g.strokeRect(rx, y0, rw, y1 - y0);
            api.text(g, api.L(r.n), rx + rw / 2, (y0 + y1) / 2, k > 0.5 ? hotc : r.open ? ink : mute, 'center', narrow ? 11 : 12.5, 600, true);
          });
          api.text(g, 'RAM', rx + rw / 2, top + 4, mute, 'center', 10.5, 600);
          const kw = f.anim('wall', hot === 'wall' ? 1 : 0), wc = api.mix(mute, hotc, kw);
          g.setLineDash([5, 4]); g.strokeStyle = wc; g.lineWidth = 2; g.beginPath(); g.moveTo(wx, seg[1][0]); g.lineTo(wx, seg[2][1]); g.stroke(); g.setLineDash([]);
          const from = [bx + bw + 4, yOf(1)];
          api.arrow(g, from, [rx - 3, (seg[0][0] + seg[0][1]) / 2], acc, 1.4);
          [1, 2].forEach(i => {
            const ty = (seg[i][0] + seg[i][1]) / 2, ex = wx - 6;
            api.line(g, from, [ex, ty], api.alpha(mute, 0.8), 1.2, [3, 3]);
            const c = 4.5; api.line(g, [ex - c, ty - c], [ex + c, ty + c], wc, 2); api.line(g, [ex - c, ty + c], [ex + c, ty - c], wc, 2);
          });
          const key = hot || '';
          if (key !== shown) {
            shown = key;
            const pick = key[0] === 'l' ? [LV[+key[1]].n + ' · ' + api.L(LV[+key[1]].who), LV[+key[1]].what] : key[0] === 'r' ? ['RAM · ' + api.L(RAM[+key[1]].n), RAM[+key[1]].what] : key === 'smc' ? ['smc', SMC] : key === 'wall' ? [api.L({ en: 'closed regions', ru: 'закрытые области' }), WALL] : null;
            out.innerHTML = pick ? `<b class="h">${api.esc(pick[0])}</b> · ${api.L(pick[1])}` : api.L(idle);
          }
        }, { height: el.clientWidth < 560 ? 260 : 250 });
      },
    },

    { type: 'h', id: 'fastboot', text: { en: '<code>fastboot boot</code> starts an image from RAM', ru: '<code>fastboot boot</code> запускает образ из RAM' } },
    { type: 'text', html: {
      en: '<p>Besides starting a kernel, ABL has a mode of its own, fastboot. In it the phone shows a menu and waits for commands over USB; the computer sends them with a program also called <code>fastboot</code>. The phone gets there with <code>adb reboot bootloader</code> (adb is a computer program for talking to a running Android). Two commands matter. <code>fastboot flash boot file.img</code> writes the file into the <code>boot</code> partition, and the phone starts it at every power-on from then on. <code>fastboot boot file.img</code> sends the file into RAM and starts it once; storage stays untouched, and the next restart brings back the old Android.</p><p>From the factory the bootloader is locked: it starts only images signed by the vendor, so a stolen phone cannot be given another kernel. Unlocking turns that check off and wipes the phone, so the owner\'s data cannot be read with a swapped kernel either. An unlocked ABL shows a warning screen at every start and then starts unsigned images.</p><p>This phone\'s bootloader is unlocked. If an image does not work, a restart is enough: hold the power button for about <b>10 seconds</b>, and the normal Android boots.</p>',
      ru: '<p>Помимо запуска ядра, у ABL есть отдельный режим, fastboot. В нём телефон показывает меню и ждёт команд по USB, а компьютер шлёт их программой с тем же названием, <code>fastboot</code>. Перевести телефон в этот режим можно командой <code>adb reboot bootloader</code> (adb — программа на компьютере, которая общается с запущенным Android). Из команд fastboot здесь важны две. <code>fastboot flash boot file.img</code> записывает файл в раздел <code>boot</code>, и с этого момента телефон запускает его при каждом включении. <code>fastboot boot file.img</code> отправляет файл в RAM и запускает один раз; хранилище остаётся нетронутым, и после следующей перезагрузки снова загружается прежний Android.</p><p>С завода загрузчик заблокирован: он запускает только образы с подписью производителя, чтобы украденному телефону нельзя было подсунуть другое ядро. Разблокировка отключает эту проверку и заодно стирает все данные на телефоне: иначе их можно было бы прочитать с помощью подменённого ядра. Разблокированный ABL при каждом запуске показывает экран-предупреждение, а потом запускает и неподписанные образы.</p><p>На этом телефоне загрузчик разблокирован. Если образ не заработал, достаточно перезагрузки: подержать кнопку питания секунд <b>10</b>, и загрузится обычный Android.</p>',
    } },
    { type: 'details', kind: 'phone', title: { en: 'Unlocking the bootloader', ru: 'Разблокировка загрузчика' }, blocks: [
      { type: 'text', html: {
        en: '<p>On the OnePlus 5 it is <code>adb reboot bootloader</code>, then <code>fastboot oem unlock</code> and a confirmation on the phone. Unlocking wipes the phone. Newer phones use <code>fastboot flashing unlock</code>; some vendors want a code from their website first.</p>',
        ru: '<p>На OnePlus 5 это <code>adb reboot bootloader</code>, потом <code>fastboot oem unlock</code> и подтверждение на самом телефоне. При разблокировке все данные стираются. На телефонах поновее команда другая, <code>fastboot flashing unlock</code>, а некоторые производители сначала просят получить код на их сайте.</p>',
      } },
    ] },

    { type: 'h', id: 'load', text: { en: 'The bootloader puts the kernel at 0x80080000', ru: 'Загрузчик кладёт ядро в 0x80080000' } },
    { type: 'text', html: {
      en: '<p>The CPU reaches memory and devices through numbered addresses, one per byte, written in hex. Not every address is RAM. On this phone RAM begins at <code>0x80000000</code>, 2 GB into the address space; many lower addresses belong to devices, whose control registers appear there as if they were memory (memory-mapped I/O, MMIO). Reading or writing such an address talks to the device.</p><p>These are physical addresses: real places on the chip\'s memory bus. Under Linux every program sees its own invented addresses, and a piece of hardware, the MMU, translates them into physical ones. At the jump the MMU is off, so every address in the code is physical, and so is every address in the map below.</p>',
      ru: '<p>Процессор обращается к памяти и устройствам по адресам: это номера, по одному на байт, и пишут их обычно в hex. За адресом не обязательно стоит RAM. На этом телефоне RAM начинается с <code>0x80000000</code>, то есть через 2 ГБ от начала адресного пространства, а многие адреса ниже отданы устройствам: их управляющие регистры видны там так, будто это память (ввод-вывод через память, MMIO). Чтение и запись по такому адресу уходят прямо в устройство.</p><p>Всё это физические адреса, то есть настоящие места на шине памяти чипа. Под Linux каждая программа видит свои, выдуманные адреса, а в физические их переводит отдельная железка, MMU. В момент прыжка MMU выключен, поэтому все адреса в коде физические, и на карте ниже тоже.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'Physical memory after the jump', ru: 'Физическая память после прыжка' },
      caption: { en: 'Low addresses on top, not to scale.', ru: 'Младшие адреса сверху, не в масштабе.' },
      setup(el, api) {
        Course.kit.memMap(el, api, [...Course.kit.memRows(0x800815C0, 0x800915C0, { en: 'The Image ABL copied here and jumped to: 5 568 bytes of code and data.', ru: 'Image, который ABL скопировал сюда и в который прыгнул: 5 568 байт кода и данных.' }), { gap: true, name: { en: '… the rest of the 8 GB', ru: '… остальные 8 ГБ' } }]);
      },
    },
    { type: 'text', html: {
      en: '<p>The bootloader here is ABL, Qualcomm\'s UEFI application named LinuxLoader. It ignores the load addresses written in the boot image header. The kernel always goes to RAM start + <code>0x80000</code>, which is <b>0x80080000</b> on this phone. The device tree goes to RAM start + <code>0x3200000</code>, <b>0x83200000</b>, and its address arrives in register <code>x0</code>.</p><p>Between the two lie <b>0x3180000</b> bytes, almost 50 MB. This kernel needs 71 104 of them.</p>',
      ru: '<p>Загрузчик здесь — ABL от Qualcomm, UEFI-приложение LinuxLoader. Адреса загрузки из заголовка boot image он игнорирует. Ядро он всегда кладёт по адресу «начало RAM + <code>0x80000</code>», на этом телефоне это <b>0x80080000</b>. Дерево устройств попадает в «начало RAM + <code>0x3200000</code>», то есть в <b>0x83200000</b>, и этот адрес ABL передаёт ядру в регистре <code>x0</code>.</p><p>Между ядром и деревом <b>0x3180000</b> байт, почти 50 МБ. Ядру из них нужно 71 104.</p>',
    } },
    { type: 'details', kind: 'phone', title: { en: 'Where RAM starts, and whether the phone boots through ABL', ru: 'Где начинается RAM и грузится ли телефон через ABL' }, blocks: [
      { type: 'text', html: {
        en: '<p>All commands in these boxes run in <code>adb shell</code> on the phone; <code>su -c</code> runs one as root. RAM start is the first <code>System RAM</code> line of <code>/proc/iomem</code>. Android\'s own kernel sits at the same offset, as <code>Kernel code</code>:</p>',
        ru: '<p>Все команды в таких блоках выполняются в <code>adb shell</code> на телефоне; <code>su -c</code> запускает команду от root. Начало RAM — первая строка <code>System RAM</code> в <code>/proc/iomem</code>. Ядро самого Android лежит на том же смещении, это строка <code>Kernel code</code>:</p>',
      } },
      { type: 'code', lang: 'console', code: "$ su -c 'grep \"System RAM\" /proc/iomem'\n80000000-857fffff : System RAM\n88f00000-8aafffff : System RAM\n95700000-27ccbffff : System RAM\n$ su -c 'grep \"Kernel code\" /proc/iomem'\n  80080000-819fffff : Kernel code" },
      { type: 'text', html: {
        en: '<p>A partition named <code>abl</code> means the phone boots through ABL:</p>',
        ru: '<p>Если есть раздел с именем <code>abl</code>, телефон грузится через ABL:</p>',
      } },
      { type: 'code', lang: 'console', code: "$ su -c 'ls /dev/block/bootdevice/by-name/ | grep abl'\nabl\nablbak" },
      { type: 'text', html: {
        en: '<p>Qualcomm phones of this generation and newer boot through ABL; older Qualcomm phones use LK. Phones with MediaTek or Exynos chips have other bootloaders, and there the addresses and the rules of this chapter are different.</p>',
        ru: '<p>Телефоны на Qualcomm этого поколения и новее грузятся через ABL; более старые на Qualcomm — через LK. У телефонов на MediaTek и Exynos загрузчики другие, поэтому адреса и правила из этой главы там будут другими.</p>',
      } },
    ] },
    { type: 'details', kind: 'more', title: { en: 'What else ABL leaves behind at the jump', ru: 'Что ещё ABL оставляет в момент прыжка' }, blocks: [
      { type: 'text', html: {
        en: '<p>The MMU and the data and instruction caches are off, interrupts are masked, and only CPU 0 runs. Registers <code>x1</code>–<code>x3</code> are 0. With the MMU off every address is a physical address, and with the caches off each write goes straight to RAM.</p><p>The image itself must be an Android boot image with header version 1 and 4096-byte pages. Inside it the kernel must be gzip-compressed, with the device tree glued right after the end of the gzip data; an uncompressed kernel is accepted only with a special <code>UNCOMPRESSED_IMG</code> prefix. The kernel plus its zeroed data must fit below the device tree, under <code>0x3180000</code> bytes.</p>',
        ru: '<p>MMU, кэш данных и кэш инструкций выключены, прерывания замаскированы, работает только CPU 0. Регистры <code>x1</code>–<code>x3</code> равны 0. С выключенным MMU каждый адрес физический, а с выключенными кэшами каждая запись идёт прямо в RAM.</p><p>Сам образ должен быть Android boot image с заголовком версии 1 и страницами по 4096 байт. Ядро внутри должно быть сжато gzip, а дерево устройств приклеено сразу за концом данных gzip; несжатое ядро принимается только с особым префиксом <code>UNCOMPRESSED_IMG</code>. Ядро вместе с обнулёнными данными должно поместиться ниже дерева устройств, в <code>0x3180000</code> байт.</p>',
      } },
    ] },

    { type: 'h', id: 'dtb', text: { en: 'ABL picks a device tree by two numbers', ru: 'ABL выбирает дерево устройств по двум числам' } },
    { type: 'text', html: {
      en: '<p>A kernel has to know the hardware it runs on: how much RAM there is and where, at which address each device sits, which interrupt line each one uses. Phone chips have no standard way to ask the hardware itself, so the kernel gets a ready description: a data file, the device tree, handed over by the bootloader. One Linux kernel runs on many phones; only the tree differs. It is written as text (<code>.dts</code>) and compiled to binary (<code>.dtb</code>) by the tool <code>dtc</code>.</p>',
      ru: '<p>Ядру надо знать железо, на котором оно работает: сколько RAM и где она, по какому адресу сидит каждое устройство и какая у него линия прерывания. Стандартного способа спросить это у самого железа у телефонных чипов нет, поэтому ядро получает готовое описание. Это файл с данными, дерево устройств, и передаёт его загрузчик. Одно и то же ядро Linux работает на многих телефонах, меняется только дерево. Пишут его текстом (<code>.dts</code>), а утилита <code>dtc</code> компилирует текст в двоичный вид (<code>.dtb</code>).</p>',
    } },
    { type: 'text', html: {
      en: '<p>A boot image carries one or more device trees glued after the kernel; the stock Android image of this phone carries <b>19</b>, one per board variant. ABL takes the one whose <code>qcom,msm-id</code> (the chip) and <code>qcom,board-id</code> (the board) match the phone. If none matches, it refuses to boot.</p><p>The device tree of this kernel is <b>577 bytes</b>: the two numbers and two empty nodes, <code>/chosen</code> and <code>/memory</code>, which ABL fills in with the command line and the RAM ranges.</p>',
      ru: '<p>В boot image за ядром приклеено одно или несколько деревьев; в заводском образе Android этого телефона их <b>19</b>, по одному на вариант платы. ABL берёт то, у которого <code>qcom,msm-id</code> (чип) и <code>qcom,board-id</code> (плата) совпадают с телефоном. Если не подошло ни одно, ABL отказывается грузить образ.</p><p>У этого ядра дерево устройств занимает <b>577 байт</b>: в нём эти два числа и два пустых узла, <code>/chosen</code> и <code>/memory</code>, куда ABL сам вписывает командную строку и диапазоны RAM.</p>',
    } },
    { type: 'details', kind: 'phone', title: { en: 'Two numbers to look up on the phone', ru: 'Два числа для вашего телефона' }, blocks: [
      { type: 'code', lang: 'console', code: "$ su -c 'xxd /sys/firmware/devicetree/base/qcom,msm-id'\n00000000: 0000 0124 0002 0001                      ...$....\n$ su -c 'xxd /sys/firmware/devicetree/base/qcom,board-id'\n00000000: 0000 0008 0000 0000 0000 41db 0000 0018  ..........A....." },
      { type: 'text', html: {
        en: '<p><code>/sys/firmware/devicetree/base</code> is the tree Android booted with. The values are 32-bit numbers, highest byte first: <code>msm-id = &lt;0x124 0x20001&gt;</code>, <code>board-id = &lt;8 0 0x41db 0x18&gt;</code>. These two properties exist only on Qualcomm phones.</p>',
        ru: '<p><code>/sys/firmware/devicetree/base</code> — дерево, с которым загрузился Android. Значения — 32-битные числа, старший байт первым: <code>msm-id = &lt;0x124 0x20001&gt;</code>, <code>board-id = &lt;8 0 0x41db 0x18&gt;</code>. Эти два свойства есть только у телефонов на Qualcomm.</p>',
      } },
    ] },
    { type: 'details', kind: 'code', title: { en: 'The device tree of this kernel', ru: 'Дерево устройств этого ядра' }, blocks: [
      { type: 'code', from: 'ch00:crates/board/cheeseburger/cheeseburger.dts', notes: {
        '4-5': { en: 'Addresses and sizes are two 32-bit cells each (64 bits). ABL requires the two to be equal.', ru: 'Адреса и размеры — по две 32-битные ячейки (64 бита). ABL требует, чтобы эти два числа совпадали.' },
        '8': { en: 'Chip id (MSM8998) and revision, as in the live tree on the phone.', ru: 'Номер чипа (MSM8998) и ревизия, как в живом дереве на телефоне.' },
        '9': { en: 'Board id, same source. A mismatch here and ABL refuses to boot.', ru: 'Номер платы, оттуда же. Не совпадёт — ABL откажется загружаться.' },
        '11-13': { en: 'ABL writes the command line here.', ru: 'Сюда ABL пишет командную строку.' },
        '15-18': { en: 'ABL writes the real RAM ranges here.', ru: 'Сюда ABL пишет настоящие диапазоны RAM.' },
        '25-28': { en: 'Marks the framebuffer memory (36 MB reserved) as not ordinary RAM. The kernel does not read this tree; the node documents what it relies on.', ru: 'Помечает память фреймбуфера (зарезервировано 36 МБ) как не обычную RAM. Ядро это дерево не читает; узел записывает, на что оно полагается.' },
      } },
    ] },

    { type: 'h', id: 'build', text: { en: 'The kernel travels in a 12 KB boot image', ru: 'Ядро едет в boot image на 12 КБ' } },
    { type: 'text', html: {
      en: '<p>The file ABL takes is an Android boot image. It starts with a header, a fixed table that begins with the text <code>ANDROID!</code> and says how long the kernel is, how long the ramdisk is (a small starter file system Linux unpacks at boot) and how big a page is. The pieces follow, each starting on a page boundary. Without the header ABL could not tell where the kernel ends and the ramdisk begins.</p><p>The code is Rust, built on the computer for another CPU, the phone\'s 64-bit ARM. Rust\'s build tool is <code>cargo</code>; the code is split into crates (Rust packages) built together as one workspace, and the build steps after the compiler are a small Rust program in the same workspace, <code>xtask</code>, run as <code>cargo xtask …</code>.</p>',
      ru: '<p>ABL принимает файл в формате Android boot image. В начале файла стоит заголовок: таблица фиксированного вида, которая открывается текстом <code>ANDROID!</code> и сообщает длину ядра, длину ramdisk (это маленькая стартовая файловая система, Linux распаковывает её при загрузке) и размер страницы. За заголовком идут сами части, каждая с начала новой страницы. Без заголовка ABL не понял бы, где кончается ядро и начинается ramdisk.</p><p>Код написан на Rust, а собирается на компьютере под другой процессор, 64-битный ARM телефона. Собирает его <code>cargo</code>, сборщик Rust. Код разбит на крейты (так в Rust называются пакеты), и все они собираются вместе как один workspace. Шаги сборки, которые идут после компилятора, выполняет маленькая программа на Rust из того же workspace, <code>xtask</code>; запускается она как <code>cargo xtask …</code>.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'Build steps and sizes', ru: 'Шаги сборки и размеры' },
      caption: { en: 'The stages of <code>cargo xtask boot</code>; bar length is the size on a logarithmic scale (each step 10 times more).', ru: 'Шаги <code>cargo xtask boot</code>; длина полосы — размер в логарифмическом масштабе (каждое деление в 10 раз больше).' },
      setup(el, api) {
        const S = [
          { name: 'kernel (ELF)', size: 739208, tool: 'cargo build', bytes: '7f 45 4c 46', what: { en: 'What the Rust compiler and linker produce: the code plus headers, symbol names and debug info. The CPU cannot run this file directly.', ru: 'Что выдают компилятор Rust и линкер: код плюс заголовки, имена символов и отладочная информация. Процессор не может выполнить этот файл напрямую.' } },
          { name: 'Image', size: 5568, tool: 'flat.rs', bytes: '10 00 00 14', what: { en: 'The flat binary: exactly the bytes that will sit in RAM from <code>0x80080000</code> on. It starts with the 64-byte arm64 header; its first 4 bytes are a branch instruction.', ru: 'Плоский бинарник: ровно те байты, что будут лежать в RAM начиная с <code>0x80080000</code>. Он начинается с 64-байтного заголовка arm64; его первые 4 байта — инструкция перехода.' } },
          { name: 'gzip', size: 1363, tool: 'flate2', bytes: '1f 8b 08 00', what: { en: 'The Image compressed, because ABL insists on gzip. Most of the Image is zeros and repeats, so it shrinks to a quarter.', ru: 'Сжатый Image, потому что ABL требует gzip. Большая часть Image — нули и повторы, поэтому он сжимается вчетверо.' } },
          { name: { en: '+ device tree', ru: '+ дерево устройств' }, size: 1940, tool: 'dtc', bytes: '… d0 0d fe ed', what: { en: 'The 577-byte device tree (it starts with the magic <code>d0 0d fe ed</code>) glued right after the gzip data: 1 363 + 577 = 1 940 bytes.', ru: 'Дерево устройств в 577 байт (оно начинается с сигнатуры <code>d0 0d fe ed</code>), приклеенное сразу за данными gzip: 1 363 + 577 = 1 940 байт.' } },
          { name: 'boot.img', size: 12288, tool: 'bootimg.rs', bytes: '41 4e 44 52 4f 49 44 21', what: { en: 'An Android boot image, header version 1: header page, kernel page, ramdisk page, 4096 bytes each. It starts with the text <code>ANDROID!</code>.', ru: 'Android boot image, заголовок версии 1: страница заголовка, страница ядра, страница ramdisk, по 4096 байт. Он начинается с текста <code>ANDROID!</code>.' } },
          { name: { en: 'phone RAM', ru: 'RAM телефона' }, size: 71104, tool: 'fastboot boot', bytes: '@ 0x80080000', what: { en: '<code>fastboot boot</code> sends the file over USB into RAM only. ABL unpacks it: Image at <code>0x80080000</code>, device tree at <code>0x83200000</code>. The kernel needs 71 104 bytes there (<code>image_size</code> = <code>0x115c0</code>): code, zeroed data and a 64 KB stack.', ru: '<code>fastboot boot</code> отправляет файл по USB только в RAM. ABL распаковывает его: Image по адресу <code>0x80080000</code>, дерево устройств — <code>0x83200000</code>. Ядру нужно там 71 104 байта (<code>image_size</code> = <code>0x115c0</code>): код, обнулённые данные и стек в 64 КБ.' } },
        ];
        const out = api.readout(el);
        const hint = '';
        let shown = -2;
        api.fig(el, (g, W, H, f) => {
          const narrow = W < 560;
          const nameW = narrow ? 112 : 150, rowH = (H - 30) / S.length, x0 = nameW + 14, xMax = W - (narrow ? 74 : 110);
          const lo = Math.log10(500), hi = Math.log10(1e6);
          const p = f.at;
          let hot = -1;
          S.forEach((s, i) => { const y = 8 + i * rowH; if (api.inRect(p, 0, y, W, rowH)) hot = i; });
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          for (let d = 3; d <= 6; d++) {
            const x = x0 + (d - lo) / (hi - lo) * (xMax - x0);
            api.line(g, [x, 6], [x, H - 22], api.alpha(mute, 0.25), 1, [2, 3]);
            api.text(g, ['1 KB', '10 KB', '100 KB', '1 MB'][d - 3], x, H - 11, mute, 'center', 11, 400);
          }
          S.forEach((s, i) => {
            const k = f.anim('s' + i, hot === i ? 1 : 0);
            const y = 8 + i * rowH + rowH / 2;
            const len = (Math.log10(s.size) - lo) / (hi - lo) * (xMax - x0);
            const bh = Math.min(16, rowH * 0.42);
            g.fillStyle = api.mix(api.alpha(acc, 0.35), hotc, k); g.fillRect(x0, y - bh / 2 - 2 * k, Math.max(2, len), bh);
            api.text(g, api.L(s.name), 4 + 3 * k, y - 7, k > 0.5 ? hotc : ink, 'left', narrow ? 12.5 : 13.5, 600);
            api.mono(g, s.tool, 4 + 3 * k, y + 9, mute, 'left', 11, 400);
            api.mono(g, api.dec(s.size), x0 + Math.max(2, len) + 8, y - 2 * k, k > 0.5 ? hotc : ink, 'left', 11.5, 600);
            if (i < S.length - 1) api.arrow(g, [nameW - 4, y + 14], [nameW - 4, y + rowH - 14], api.alpha(mute, 0.6), 1);
          });
          if (hot !== shown) {
            shown = hot;
            const s = S[hot];
            out.innerHTML = s ? `<b>${api.esc(api.L(s.name))}</b> · ${api.dec(s.size)} ${api.L({ en: 'bytes', ru: 'байт' })} · ${api.L({ en: 'first bytes', ru: 'первые байты' })} <code>${s.bytes}</code><br>${api.L(s.what)}` : `<span class="mute">${hint}</span>`;
          }
        }, { height: 330 });
      },
    },
    { type: 'text', html: {
      en: '<p><code>cargo xtask boot</code> on the computer builds the kernel for the phone\'s CPU (<code>aarch64-unknown-none</code>: 64-bit ARM, no OS underneath). Rust produces an ELF file, which carries headers and debug info the CPU cannot run, so the build cuts out the raw bytes: a flat binary of <b>5 568 bytes</b>. Then gzip, the device tree after it, and an Android boot image of three 4 KB pages: <b>12 288 bytes</b>.</p>',
      ru: '<p><code>cargo xtask boot</code> на компьютере собирает ядро под процессор телефона (<code>aarch64-unknown-none</code>: 64-битный ARM, никакой ОС под программой). Rust выдаёт ELF-файл. Кроме кода в нём лежат заголовки и отладочная информация, и выполнить такой файл процессор не может, поэтому сборка вырезает из него сырые байты. Получается плоский бинарник на <b>5 568 байт</b>. Его сжимает gzip, следом приклеивается дерево устройств, и всё это упаковывается в Android boot image из трёх страниц по 4 КБ: <b>12 288 байт</b>.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: '<code>build()</code>', ru: '<code>build()</code>' }, blocks: [
      { type: 'code', from: 'ch00:xtask/src/main.rs', lines: '22-24,61-106', notes: {
        '22-24': { en: 'Three constants. <code>DTB_GAP</code> is the distance from the load address to where ABL puts the device tree.', ru: 'Три константы. <code>DTB_GAP</code> — расстояние от адреса загрузки до места, куда ABL кладёт дерево устройств.' },
        '62-63': { en: 'Compile the kernel crate for the phone. The <code>?</code> after a call returns its error from <code>build()</code>, if there is one.', ru: 'Собрать крейт ядра для телефона. <code>?</code> после вызова возвращает его ошибку из <code>build()</code>, если она есть.' },
        '65-66': { en: 'Read the ELF and lay it out as a flat Image from <code>0x80080000</code>.', ru: 'Прочитать ELF и разложить его плоским Image от <code>0x80080000</code>.' },
        '67-74': { en: 'Check the 64-byte header and refuse a kernel that would not fit below the device tree: ABL would overwrite its end with the tree.', ru: 'Проверить 64-байтный заголовок и отказаться от ядра, которое не помещается под деревом устройств: ABL затёр бы его конец деревом.' },
        '76-82': { en: 'Compile the device tree with <code>dtc</code>, text in, binary out.', ru: 'Скомпилировать дерево устройств утилитой <code>dtc</code>: на входе текст, на выходе двоичный файл.' },
        '84-87': { en: 'gzip the Image at the best compression, then glue the device tree right after the gzip data.', ru: 'Сжать Image gzip с наилучшим сжатием и приклеить дерево устройств сразу за данными gzip.' },
        '89-96': { en: 'Pack header, kernel and a 16-byte empty ramdisk into an Android boot image.', ru: 'Упаковать заголовок, ядро и пустой ramdisk в 16 байт в Android boot image.' },
        '97-105': { en: 'Keep the Image for inspection and print the sizes: <code>Image 5568 bytes (needs 0x115c0 in RAM), gzip+dtb 1940 bytes</code>.', ru: 'Сохранить Image для изучения и напечатать размеры: <code>Image 5568 bytes (needs 0x115c0 in RAM), gzip+dtb 1940 bytes</code>.' },
      } },
      { type: 'code', from: 'ch00:xtask/src/flat.rs', lines: '10-33', notes: {
        '13-17': { en: 'Segments with no bytes in the file are skipped: zeroed data and the stack are only zeros, and the assembly clears that memory itself. So the file is 5 568 bytes while the kernel needs 71 104 bytes of RAM.', ru: 'Сегменты без байтов в файле пропускаются: обнулённые данные и стек — одни нули, а ассемблер сам очищает эту память. Поэтому файл весит 5 568 байт, а ядру нужно 71 104 байта RAM.' },
        '18-21': { en: 'A segment below the load address could never be placed: refuse it.', ru: 'Сегмент ниже адреса загрузки положить некуда: отказ.' },
        '22-27': { en: 'Copy the segment to its offset from the load address, growing the output with zeros if needed.', ru: 'Скопировать сегмент на его смещение от адреса загрузки, при необходимости дополнив результат нулями.' },
      } },
      { type: 'code', from: 'ch00:xtask/src/bootimg.rs', lines: '36-67', notes: {
        '37': { en: '<code>"ANDROID!"</code>: the first 8 bytes of every boot image.', ru: '<code>"ANDROID!"</code>: первые 8 байт любого boot image.' },
        '38-49': { en: 'Ten 32-bit words: kernel size (1 940), kernel address (0: ABL ignores it), ramdisk size (16) and address, second-stage size and address, tags address, page size 4096, header version 1, OS version.', ru: 'Десять 32-битных слов: размер ядра (1 940), адрес ядра (0: ABL его игнорирует), размер ramdisk (16) и адрес, размер и адрес второй стадии, адрес тегов, размер страницы 4096, версия заголовка 1, версия ОС.' },
        '53-59': { en: 'Fixed-size fields: name, command line, id, extra command line, recovery dtbo size and offset, all zero here, and last the header\'s own size, 1 648.', ru: 'Поля фиксированного размера: имя, командная строка, id, дополнительная командная строка, размер и смещение recovery dtbo — здесь все нули, — и последним собственный размер заголовка, 1 648.' },
        '62-67': { en: 'Header, kernel, ramdisk, each padded with zeros to a whole page. Three parts × 4 KB = the 12 KB file.', ru: 'Заголовок, ядро, ramdisk, каждый добит нулями до целой страницы. Три части × 4 КБ = файл в 12 КБ.' },
      } },
    ] },

    { type: 'h', id: 'header', text: { en: 'The first 4 bytes of the kernel jump over its 64-byte header', ru: 'Первые 4 байта ядра перепрыгивают его 64-байтный заголовок' } },
    {
      type: 'widget',
      title: { en: 'The arm64 Image header, byte by byte', ru: 'Заголовок arm64 Image, байт за байтом' },
      caption: { en: 'The first 64 bytes of <code>target/os/Image</code>, 16 per row.', ru: 'Первые 64 байта <code>target/os/Image</code>, по 16 в строке.' },
      setup(el, api) {
        const F = [
          { o: 0, n: 4, name: 'code0', what: { en: 'An instruction: “branch 16 instructions (64 bytes) forward”, just past the header, to <code>primary_entry</code>. Its top 6 bits are <code>000101</code>, the encoding of an unconditional branch.', ru: 'Инструкция: «перейти на 16 инструкций (64 байта) вперёд», сразу за заголовок, на <code>primary_entry</code>. Её старшие 6 бит — <code>000101</code>, код безусловного перехода.' } },
          { o: 4, n: 4, name: 'code1', what: { en: 'Room for a second instruction; unused.', ru: 'Место для второй инструкции; не используется.' } },
          { o: 8, n: 8, name: 'text_offset', what: { en: '“Load me 512 KB after the start of RAM.”', ru: '«Положи меня через 512 КБ от начала RAM.»' } },
          { o: 16, n: 8, name: 'image_size', what: { en: 'RAM the kernel needs, including zeroed data and the 64 KB stack, not just the file: 71 104 bytes. The linker computes it.', ru: 'Сколько RAM нужно ядру, включая обнулённые данные и стек в 64 КБ, а не только файл: 71 104 байта. Его вычисляет линкер.' } },
          { o: 24, n: 8, name: 'flags', what: { en: '<code>0xa</code> = <code>1010</code> in binary: bit 0 = 0, little-endian; bits 1–2 = 01, 4 KB pages; bit 3 = 1, may be placed anywhere in RAM.', ru: '<code>0xa</code> = <code>1010</code> в двоичной: бит 0 = 0 — little-endian; биты 1–2 = 01 — страницы по 4 КБ; бит 3 = 1 — можно класть в любое место RAM.' } },
          { o: 32, n: 8, name: 'res2', what: { en: 'Reserved, zero.', ru: 'Зарезервировано, ноль.' } },
          { o: 40, n: 8, name: 'res3', what: { en: 'Reserved, zero.', ru: 'Зарезервировано, ноль.' } },
          { o: 48, n: 8, name: 'res4', what: { en: 'Reserved, zero.', ru: 'Зарезервировано, ноль.' } },
          { o: 56, n: 4, name: 'magic', what: { en: 'The signature that says “64-bit ARM kernel”: the letters <code>A R M</code> and the byte <code>0x64</code>, which is also the letter <code>d</code>.', ru: 'Сигнатура «ядро для 64-битного ARM»: буквы <code>A R M</code> и байт <code>0x64</code>, он же буква <code>d</code>.' } },
          { o: 60, n: 4, name: 'res5', what: { en: 'Reserved, zero. The header ends here, at byte 64.', ru: 'Зарезервировано, ноль. Здесь, на байте 64, заголовок кончается.' } },
        ];
        const fieldAt = i => F.findIndex(x => i >= x.o && i < x.o + x.n);
        const out = api.readout(el);
        const hint = '';
        let shown = -2;
        api.fig(el, (g, W, H, f) => {
          const lab = W < 560 ? 34 : 52, cw = Math.min(40, (W - lab - 8) / 16), ch = Math.min(40, cw * 1.25), x0 = lab, y0 = 14;
          const p = f.at;
          let hb = -1;
          if (api.inRect(p, x0, y0, cw * 16, ch * 4)) hb = Math.floor((p.y - y0) / ch) * 16 + Math.floor((p.x - x0) / cw);
          const hf = hb >= 0 ? fieldAt(hb) : -1;
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          for (let r = 0; r < 4; r++) api.mono(g, '0x' + (r * 16).toString(16).padStart(2, '0'), x0 - 8, y0 + r * ch + ch / 2, mute, 'right', W < 560 ? 10 : 11.5, 400);
          F.forEach((fd, fi) => {
            const k = f.anim('f' + fi, hf === fi ? 1 : 0);
            for (let i = fd.o; i < fd.o + fd.n; i++) {
              const x = x0 + (i % 16) * cw, y = y0 + Math.floor(i / 16) * ch;
              g.fillStyle = api.mix(api.alpha(acc, fi % 2 ? 0.08 : 0.18), api.alpha(hotc, 0.22), k);
              g.fillRect(x + 1, y + 1, cw - 2, ch - 2);
              const v = HEADER[i];
              api.mono(g, v.toString(16).padStart(2, '0'), x + cw / 2, y + ch / 2 - (fd.name === 'magic' ? 5 : 0), k > 0.5 ? hotc : v ? ink : mute, 'center', Math.min(14, cw * 0.42), v ? 600 : 400, false);
              if (fd.name === 'magic') api.mono(g, String.fromCharCode(v), x + cw / 2, y + ch / 2 + 9, mute, 'center', Math.min(11, cw * 0.34), 400, false);
            }
            if (k > 0.02) {
              const a = fd.o, z = fd.o + fd.n - 1, r = Math.floor(a / 16);
              const y = y0 + (r + 1) * ch + 2;
              g.globalAlpha = k;
              api.line(g, [x0 + (a % 16) * cw + 2, y], [x0 + (z % 16 + 1) * cw - 2, y], hotc, 2);
              g.globalAlpha = 1;
            }
          });
          if (hf !== shown) {
            shown = hf;
            if (hf < 0) { out.innerHTML = `<span class="mute">${hint}</span>`; return; }
            const fd = F[hf];
            const bytes = HEADER.slice(fd.o, fd.o + fd.n);
            let v = 0n; bytes.forEach((b, i) => { v |= BigInt(b) << BigInt(8 * i); });
            out.innerHTML = `<b class="h">${fd.name}</b> · ${api.L({ en: 'offset', ru: 'смещение' })} <code>0x${fd.o.toString(16).padStart(2, '0')}</code> · ${api.L({ en: 'bytes', ru: 'байты' })} <code>${bytes.map(b => b.toString(16).padStart(2, '0')).join(' ')}</code> → <code>0x${v.toString(16)}</code><br>${api.L(fd.what)}`;
          }
        }, { height: Math.round(4 * Math.min(40, (el.clientWidth - (el.clientWidth < 560 ? 34 : 52) - 8) / 16) * 1.25 + 34) });
      },
    },
    { type: 'text', html: {
      en: '<p>ABL reads a 64-byte header at the start of the kernel, in the format Linux uses on arm64. At offset <code>0x38</code> it expects the magic <code>ARM\\x64</code>; from <code>image_size</code> it learns how much RAM the kernel needs. Then it jumps to byte 0, so byte 0 must be an instruction: <code>b primary_entry</code>, a jump 64 bytes ahead.</p><p>Numbers in the header are little-endian, lowest byte first: the bytes <code>c0 15 01 00</code> are <b>0x115c0</b>, 71 104 bytes. After every build <code>xtask</code> parses this header again on the computer, so a broken header fails right there, at build time, with a message.</p>',
      ru: '<p>В начале ядра ABL читает заголовок на 64 байта, в том же формате, что у Linux на arm64. По смещению <code>0x38</code> он ждёт сигнатуру <code>ARM\\x64</code>, а из поля <code>image_size</code> узнаёт, сколько RAM нужно ядру. После этого он прыгает на байт 0, так что в самом начале должна стоять инструкция. Это <code>b primary_entry</code>, прыжок на 64 байта вперёд.</p><p>Числа в заголовке little-endian, младший байт первым: байты <code>c0 15 01 00</code> — это <b>0x115c0</b>, 71 104 байта. После каждой сборки <code>xtask</code> ещё раз разбирает этот заголовок на компьютере, так что ошибка в нём всплывёт уже при сборке.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: 'The header in assembly', ru: 'Заголовок на ассемблере' }, blocks: [
      { type: 'code', from: 'ch00:crates/kernel/src/boot.S', lines: '1-13', title: { en: 'crates/kernel/src/boot.S, part 1: the header', ru: 'crates/kernel/src/boot.S, часть 1: заголовок' }, notes: {
        '1': { en: 'Put what follows into a section named <code>.text.head</code>; <code>"ax"</code> = it takes memory and is executable. The linker script places this section first.', ru: 'Положить то, что ниже, в секцию <code>.text.head</code>; <code>"ax"</code> — она занимает память и исполняемая. Скрипт линкера ставит эту секцию первой.' },
        '2-3': { en: 'A label: a name for this address, <code>0x80080000</code>. Global, so the linker script can name it as the entry point.', ru: 'Метка: имя для этого адреса, <code>0x80080000</code>. Глобальная, чтобы скрипт линкера мог назвать её точкой входа.' },
        '4': { en: '<code>code0</code>. ABL jumps to byte 0; this instruction jumps over the header.', ru: '<code>code0</code>. ABL прыгает в байт 0; эта инструкция перепрыгивает заголовок.' },
        '5': { en: '<code>code1</code>: 4 zero bytes.', ru: '<code>code1</code>: 4 нулевых байта.' },
        '6': { en: '<code>text_offset</code>. <code>.quad</code> = 8 bytes.', ru: '<code>text_offset</code>. <code>.quad</code> — 8 байт.' },
        '7': { en: '<code>image_size</code>: a symbol the linker computes.', ru: '<code>image_size</code>: символ, который вычисляет линкер.' },
        '8': { en: '<code>flags</code>.', ru: '<code>flags</code>.' },
        '9-11': { en: '<code>res2</code>, <code>res3</code>, <code>res4</code>.', ru: '<code>res2</code>, <code>res3</code>, <code>res4</code>.' },
        '12': { en: 'The magic.', ru: 'Сигнатура.' },
        '13': { en: '<code>res5</code>. The header ends at byte 64.', ru: '<code>res5</code>. Заголовок кончается на байте 64.' },
      } },
    ] },

    { type: 'h', id: 'entry', text: { en: 'Forty lines of assembly set up a stack and call Rust', ru: 'Сорок строк ассемблера готовят стек и вызывают Rust' } },
    { type: 'text', html: {
      en: '<p>The CPU runs machine code: on arm64, instructions of 4 bytes each, one after another. Assembly is the same instructions written as text, one per line. They work on registers, the CPU\'s own 31 general slots <code>x0</code>–<code>x30</code> plus a few special ones such as <code>sp</code>, the stack pointer.</p><p>Compiled Rust expects a few things to be ready when it starts. At the jump, they are not. Every function call keeps its return address and local variables on the stack, a piece of RAM that <code>sp</code> points to, and at the jump <code>sp</code> points nowhere useful. Global variables that start at zero (the <code>.bss</code> section) are expected to be zero, and RAM holds whatever was there before. So the first instructions are assembly: they prepare the stack and <code>.bss</code>.</p>',
      ru: '<p>Процессор выполняет машинный код: на arm64 это инструкции по 4 байта, одна за другой. Ассемблер — те же инструкции, записанные текстом, по одной на строку. Работают они с регистрами, ячейками внутри самого процессора: это 31 регистр общего назначения, <code>x0</code>–<code>x30</code>, и несколько особых, например указатель стека <code>sp</code>.</p><p>Для скомпилированного кода на Rust уже должны быть готовы стек и начальные значения переменных. В момент прыжка это ещё не так. При каждом вызове функции адрес возврата и локальные переменные кладутся на стек, кусок RAM, на который указывает <code>sp</code>, а сразу после прыжка осмысленного адреса в <code>sp</code> нет. Глобальные переменные с нулевым начальным значением (секция <code>.bss</code>) должны быть заполнены нулями, а в RAM на их месте лежит то, что было там раньше. Поэтому первые инструкции написаны на ассемблере: они готовят стек и <code>.bss</code>.</p>',
    } },
    { type: 'text', html: {
      en: '<p><code>boot.S</code> saves <code>x0</code>, clears <code>.bss</code>, points the stack pointer at the top of a 64 KB stack, <b>0x800915C0</b>, installs the table of exception handlers and calls <code>kmain(dtb, el)</code> in Rust. <code>primary_entry</code> sits at <b>0x80080040</b>, right after the header.</p><p>The Rust code starts with the line <code>#![no_std]</code>, which switches the standard library off: <code>std</code> needs an operating system for files and threads, and there is none underneath.</p>',
      ru: '<p><code>boot.S</code> сохраняет <code>x0</code>, обнуляет <code>.bss</code>, устанавливает указатель стека на вершину 64 КБ стека (<b>0x800915C0</b>), устанавливает таблицу обработчиков исключений и вызывает <code>kmain(dtb, el)</code>, функцию на Rust. Метка <code>primary_entry</code> стоит по адресу <b>0x80080040</b>, сразу за заголовком.</p><p>Код на Rust начинается со строки <code>#![no_std]</code>, она отключает стандартную библиотеку: <code>std</code> нужна операционная система (файлы, потоки), а под ядром никакой ОС нет.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: '<code>primary_entry</code>, line by line', ru: '<code>primary_entry</code>, строка за строкой' }, blocks: [
      { type: 'code', from: 'ch00:crates/kernel/src/boot.S', lines: '15-53', title: { en: 'crates/kernel/src/boot.S, part 2: primary_entry', ru: 'crates/kernel/src/boot.S, часть 2: primary_entry' }, notes: {
        '16': { en: 'Offset <code>0x40</code> = address <code>0x80080040</code>.', ru: 'Смещение <code>0x40</code> = адрес <code>0x80080040</code>.' },
        '17': { en: 'ABL put the device-tree address in <code>x0</code>. Park it in <code>x19</code>, a register that any called function must give back unchanged.', ru: 'ABL положил адрес дерева устройств в <code>x0</code>. Паркуем его в <code>x19</code> — регистр, который любая вызванная функция обязана вернуть нетронутым.' },
        '18': { en: 'Mask all four interrupt kinds: D (debug), A (SError, an asynchronous hardware error), I (IRQ), F (FIQ). ABL already did; the code does not rely on it.', ru: 'Замаскировать все четыре вида прерываний: D (отладка), A (SError, асинхронная аппаратная ошибка), I (IRQ), F (FIQ). ABL уже это сделал; код на это не полагается.' },
        '20-23': { en: 'Load the addresses of <code>__bss_start</code> and <code>__bss_end</code> into <code>x1</code> and <code>x2</code>. <code>adrp</code> finds the 4 KB page of the symbol relative to the current instruction; <code>add :lo12:</code> adds the low 12 bits. It works wherever the kernel is loaded.', ru: 'Загрузить адреса <code>__bss_start</code> и <code>__bss_end</code> в <code>x1</code> и <code>x2</code>. <code>adrp</code> находит 4-килобайтную страницу символа относительно текущей инструкции; <code>add :lo12:</code> добавляет младшие 12 бит. Работает, куда бы ядро ни загрузили.' },
        '24-28': { en: 'The loop that clears <code>.bss</code>: if <code>x1 ≥ x2</code>, done (go to <code>2</code>); otherwise store 8 zero bytes at <code>x1</code>, add 8 and loop. Here <code>.bss</code> is empty, so it exits at once.', ru: 'Цикл, который чистит <code>.bss</code>: если <code>x1 ≥ x2</code>, готово (идём на <code>2</code>); иначе записываем 8 нулевых байт по <code>x1</code>, прибавляем 8 и повторяем. Здесь <code>.bss</code> пуст, и цикл выходит сразу.' },
        '29-30': { en: 'Use the stack pointer of the kernel\'s own level (<code>SP_EL1</code>), not the one for apps.', ru: 'Пользоваться указателем стека уровня ядра (<code>SP_EL1</code>), а не тем, что для приложений.' },
        '31-33': { en: '<code>sp</code> = top of the 64 KB stack. Stacks grow downwards.', ru: '<code>sp</code> = вершина стека в 64 КБ. Стек растёт вниз.' },
        '35-36': { en: '<code>x1</code> = address of the table of exception handlers.', ru: '<code>x1</code> = адрес таблицы обработчиков исключений.' },
        '37-38': { en: 'Read the current exception level. It sits in bits 3–2, so shift right by 2: <code>x2</code> = 1 or 2.', ru: 'Прочитать текущий уровень исключений. Он лежит в битах 3–2, поэтому сдвигаем вправо на 2: <code>x2</code> = 1 или 2.' },
        '39-44': { en: 'At EL1 write the table\'s address to <code>VBAR_EL1</code>; at EL2 to <code>VBAR_EL2</code>. A bootloader may start a kernel at either level; this one started it at EL1.', ru: 'На EL1 записать адрес таблицы в <code>VBAR_EL1</code>; на EL2 — в <code>VBAR_EL2</code>. Загрузчик может запустить ядро на любом из двух уровней; этот запустил на EL1.' },
        '45-46': { en: '“Instruction synchronisation barrier”: the new table is in effect before any later instruction runs.', ru: '«Барьер синхронизации инструкций»: новая таблица вступает в силу до любой следующей инструкции.' },
        '48-50': { en: 'A function\'s first arguments go in <code>x0</code>, <code>x1</code>…, so this is <code>kmain(dtb, el)</code>. <code>bl</code> = a function call. From here on the code is Rust.', ru: 'Первые аргументы функции идут в <code>x0</code>, <code>x1</code>…, значит, это <code>kmain(dtb, el)</code>. <code>bl</code> — вызов функции. Дальше код на Rust.' },
        '51-53': { en: '<code>kmain</code> never returns. If it did, sleep forever: <code>wfe</code> (“wait for event”) idles the core instead of spinning.', ru: '<code>kmain</code> никогда не возвращается. Если бы вернулась — спать вечно: <code>wfe</code> («ждать события») усыпляет ядро процессора, а не крутит его вхолостую.' },
      } },
      { type: 'code', from: 'ch00:crates/kernel/src/main.rs', lines: '5-22', notes: {
        '5-6': { en: '<code>no_std</code>: only <code>core</code>, no standard library. <code>no_main</code>: no ordinary <code>main</code> and no Rust startup code; the entry is <code>_head</code> in assembly.', ru: '<code>no_std</code>: только <code>core</code>, без стандартной библиотеки. <code>no_main</code>: ни обычной <code>main</code>, ни стартового кода Rust; вход — <code>_head</code> на ассемблере.' },
        '12': { en: 'Assemble <code>boot.S</code> as part of this crate.', ru: 'Собрать <code>boot.S</code> как часть этого крейта.' },
        '14-17': { en: 'Rust normally renames functions in the binary; <code>#[unsafe(no_mangle)]</code> keeps the name <code>kmain</code> so the assembly can call it. <code>extern "C"</code>: arguments arrive in <code>x0</code>, <code>x1</code>. <code>-&gt; !</code>: the function never returns.', ru: 'Обычно Rust переименовывает функции в бинарнике; <code>#[unsafe(no_mangle)]</code> оставляет имя <code>kmain</code>, чтобы ассемблер мог её вызвать. <code>extern "C"</code>: аргументы приходят в <code>x0</code>, <code>x1</code>. <code>-&gt; !</code>: функция никогда не возвращается.' },
        '19-22': { en: 'Without an OS the program itself says what a panic does: here it paints the screen purple and stops.', ru: 'Без ОС программа сама решает, что делает паника: здесь она красит экран в фиолетовый и останавливается.' },
      } },
    ] },
    { type: 'details', kind: 'code', title: { en: 'The linker script: where each piece goes', ru: 'Скрипт линкера: что куда ложится' }, blocks: [
      { type: 'code', from: 'ch00:crates/kernel/linker.ld', notes: {
        '1': { en: 'The program starts at <code>_head</code>.', ru: 'Программа начинается с <code>_head</code>.' },
        '5': { en: '“The current address is <code>0x80080000</code>”: everything below is laid out from where ABL loads the kernel.', ru: '«Текущий адрес — <code>0x80080000</code>»: всё, что ниже, раскладывается от места, куда ABL грузит ядро.' },
        '7-12': { en: 'Code, in this order: the header (<code>KEEP</code> = never drop it), the boot code, the vector table, then all Rust code.', ru: 'Код в таком порядке: заголовок (<code>KEEP</code> — никогда не выбрасывать), код запуска, таблица векторов, потом весь код на Rust.' },
        '14-20': { en: 'Read-only constants, then initialised globals.', ru: 'Константы только для чтения, потом инициализированные глобальные переменные.' },
        '22-27': { en: 'Zero-initialised globals. <code>NOLOAD</code> = takes memory but no bytes in the file. The two symbols are what the clearing loop uses.', ru: 'Глобальные переменные, равные нулю. <code>NOLOAD</code> — занимает память, но не байты в файле. Два символа — те, что использует цикл очистки.' },
        '29-32': { en: 'Reserve 64 KB and name its top end.', ru: 'Зарезервировать 64 КБ и назвать их верхний конец.' },
        '34-35': { en: 'The total, written into the header\'s <code>image_size</code>.', ru: 'Итог, который попадает в поле заголовка <code>image_size</code>.' },
        '37-41': { en: 'Throw away compiler notes and unwinding tables.', ru: 'Выбросить заметки компилятора и таблицы раскрутки стека.' },
      } },
    ] },

    { type: 'h', id: 'vectors', text: { en: 'A CPU exception ends on a red screen', ru: 'Исключение процессора заканчивается красным экраном' } },
    { type: 'text', html: {
      en: '<p>An exception is the CPU leaving its normal path: a fault (a bad memory address, an unknown instruction), an interrupt from a device, or a call to a higher level. The CPU then notes where it was and jumps to a handler. It finds the handler in the vector table, a block of code whose address sits in the register <code>VBAR_EL1</code>; which entry it jumps to depends on the kind of exception. Until a kernel writes its own table\'s address there, <code>VBAR_EL1</code> holds whatever the previous program left, and a fault would jump into code that is no longer there, with nothing on screen to say what happened. So <code>boot.S</code> installs a table before it calls Rust.</p>',
      ru: '<p>Исключением называют любой случай, когда процессор сходит с обычного пути: сбой (плохой адрес памяти, неизвестная инструкция), прерывание от устройства или вызов уровня выше. Процессор запоминает, где остановился, и прыгает в обработчик. Обработчики собраны в таблицу векторов. Это кусок кода, адрес которого лежит в регистре <code>VBAR_EL1</code>, а в какую запись таблицы прыгать, зависит от вида исключения. Пока ядро не записало туда адрес своей таблицы, в <code>VBAR_EL1</code> лежит то, что оставила предыдущая программа. При сбое процессор прыгнул бы в код, которого уже нет, и по экрану было бы не понять, что произошло. Поэтому <code>boot.S</code> устанавливает таблицу ещё до вызова Rust.</p>',
    } },
    { type: 'text', html: {
      en: '<p>The kernel\'s table has 16 entries of 128 bytes at <b>0x80080800</b>. Each entry puts its own number in <code>x0</code> and calls Rust, which paints the screen red with four rows: the entry number, <code>ESR</code> (what went wrong), <code>ELR</code> (which instruction) and <code>FAR</code> (which address). A Rust panic paints it purple.</p>',
      ru: '<p>Таблица ядра лежит по адресу <b>0x80080800</b>, в ней 16 записей по 128 байт. Каждая запись кладёт свой номер в <code>x0</code> и вызывает функцию на Rust, а та закрашивает экран красным и рисует четыре строки: номер записи, <code>ESR</code> (что пошло не так), <code>ELR</code> (на какой инструкции) и <code>FAR</code> (по какому адресу). При панике Rust экран становится фиолетовым.</p>',
    } },
    { type: 'table', head: [{ en: 'Background', ru: 'Фон' }, { en: 'Meaning', ru: 'Значение' }, { en: 'Rows, top to bottom', ru: 'Строки сверху вниз' }], rows: [
      [{ en: 'blue', ru: 'синий' }, { en: 'booted fine', ru: 'загрузились нормально' }, { en: '1 exception level · 2 device-tree address · 3–6 autorefresh of ping-pong blocks 0–3 · 7 watchdog enable', ru: '1 уровень исключений · 2 адрес дерева устройств · 3–6 автообновление блоков ping-pong 0–3 · 7 включение watchdog' }],
      [{ en: 'red', ru: 'красный' }, { en: 'CPU exception', ru: 'исключение процессора' }, { en: '1 entry number · 2 ESR · 3 ELR · 4 FAR', ru: '1 номер записи · 2 ESR · 3 ELR · 4 FAR' }],
      [{ en: 'purple', ru: 'фиолетовый' }, { en: 'Rust panic', ru: 'паника Rust' }, { en: 'none', ru: 'нет' }],
    ] },
    { type: 'details', kind: 'code', title: { en: 'The vector table', ru: 'Таблица векторов' }, blocks: [
      { type: 'code', from: 'ch00:crates/kernel/src/boot.S', lines: '55-68,79-98', title: { en: 'crates/kernel/src/boot.S, part 3: the vectors', ru: 'crates/kernel/src/boot.S, часть 3: векторы' }, notes: {
        '55-59': { en: 'A macro: a template the assembler expands. Each entry starts on a 128-byte boundary, puts its own number in <code>x0</code> and jumps to common code.', ru: 'Макрос: шаблон, который разворачивает ассемблер. Каждая запись начинается на границе 128 байт, кладёт свой номер в <code>x0</code> и прыгает в общий код.' },
        '61-63': { en: 'The table must start on a 2 KB boundary; this one is at <code>0x80080800</code>.', ru: 'Таблица должна начинаться на границе 2 КБ; эта — по адресу <code>0x80080800</code>.' },
        '64-68': { en: '16 entries. Inside each group of four: synchronous (a fault caused by an instruction), IRQ, FIQ, SError. Groups: current level with <code>SP_EL0</code>, current level with <code>SP_ELx</code> (a bug in this kernel lands on entry 4), lower level 64-bit, lower level 32-bit.', ru: '16 записей. Внутри каждой четвёрки: синхронное (сбой из-за инструкции), IRQ, FIQ, SError. Четвёрки: текущий уровень с <code>SP_EL0</code>, текущий уровень с <code>SP_ELx</code> (ошибка в этом ядре попадает в запись 4), нижний уровень 64-битный, нижний уровень 32-битный.' },
        '81-85': { en: 'Which level is this? Read the matching registers below.', ru: 'Какой это уровень? Ниже читаем соответствующие регистры.' },
        '86-88': { en: 'ESR: the “syndrome”, a code for what went wrong. ELR: the address of the instruction that failed. FAR: the memory address it tried to touch.', ru: 'ESR — «синдром», код того, что пошло не так. ELR — адрес инструкции, которая упала. FAR — адрес памяти, который она пыталась тронуть.' },
        '90-93': { en: 'The same three at EL2.', ru: 'Те же три на EL2.' },
        '94-95': { en: 'Call Rust: <code>kexception(vector, esr, elr, far)</code>, which paints the red screen.', ru: 'Вызвать Rust: <code>kexception(vector, esr, elr, far)</code>, которая рисует красный экран.' },
      } },
    ] },

    { type: 'h', id: 'screen', text: { en: 'The screen is memory at 0x9D400000', ru: 'Экран — это память по адресу 0x9D400000' } },
    { type: 'text', html: {
      en: '<p>The picture on a screen lives in RAM, in a block called the framebuffer. The display hardware reads it many times a second, pixel by pixel, row by row, and carries it to the panel. To draw, a program writes numbers into that memory; no special instructions are involved. A framebuffer has three key parameters: its address, the pixel format (how many bytes a pixel takes and which byte is which colour) and the stride, the number of bytes from the start of one row to the start of the next.</p>',
      ru: '<p>Картинка на экране хранится в RAM. Этот блок памяти называется фреймбуфером. Железо дисплея много раз в секунду читает его, пиксель за пикселем, строка за строкой, и передаёт на панель. Чтобы рисовать, программа пишет в эту память числа, особых инструкций для этого нет. Для работы с фреймбуфером нужны три параметра: адрес, формат пикселя (сколько байт занимает пиксель и какой байт отвечает за какой цвет) и stride, то есть число байт от начала одной строки до начала следующей.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'One blue pixel in memory', ru: 'Один синий пиксель в памяти' },
      caption: { en: 'The colour of the report screen as a 32-bit word, and the same 4 bytes at the top-left pixel.', ru: 'Цвет экрана-отчёта как 32-битное слово и те же 4 байта в левом верхнем пикселе.' },
      setup(el, api) {
        const B = [['A', 0xFF], ['R', 0x00], ['G', 0x38], ['B', 0x48]];
        const NAMES = api.L({ en: { A: 'alpha (opacity)', R: 'red', G: 'green', B: 'blue' }, ru: { A: 'альфа (непрозрачность)', R: 'красный', G: 'зелёный', B: 'синий' } });
        const out = api.readout(el);
        const hint = '';
        let shown = -2;
        api.fig(el, (g, W, H, f) => {
          const bw = Math.min(64, (W - 140) / 4), x0 = Math.max(96, (W - 4 * bw) / 2), y1 = 30, y2 = 120, bh = 36;
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const p = f.at;
          let hot = -1;
          for (let i = 0; i < 4; i++) {
            if (api.inRect(p, x0 + i * bw, y1, bw, bh)) hot = i;
            if (api.inRect(p, x0 + i * bw, y2, bw, bh)) hot = 3 - i;
          }
          api.text(g, api.L({ en: 'the word', ru: 'слово' }), x0 - 12, y1 + bh / 2 - 7, mute, 'right', 12, 500);
          api.mono(g, '0xFF003848', x0 - 12, y1 + bh / 2 + 9, ink, 'right', 11.5, 600);
          api.text(g, api.L({ en: 'in memory', ru: 'в памяти' }), x0 - 12, y2 + bh / 2 - 7, mute, 'right', 12, 500);
          api.mono(g, '0x9D400000', x0 - 12, y2 + bh / 2 + 9, ink, 'right', 11.5, 600);
          g.fillStyle = TEAL; g.beginPath(); g.roundRect(x0 + 4 * bw + 14, y1 + 2, bh - 4, bh - 4, 5); g.fill();
          for (let i = 0; i < 4; i++) {
            const j = 3 - i, k = f.anim('b' + i, hot === i ? 1 : 0);
            api.line(g, [x0 + i * bw + bw / 2, y1 + bh + 2], [x0 + j * bw + bw / 2, y2 - 2], api.mix(api.alpha(mute, 0.4), hotc, k), 1 + k);
            [[x0 + i * bw, y1], [x0 + j * bw, y2]].forEach(([x, y]) => {
              g.fillStyle = api.mix(api.alpha(acc, 0.14), api.alpha(hotc, 0.25), k); g.fillRect(x + 2, y - 2 * k, bw - 4, bh);
              api.mono(g, B[i][1].toString(16).toUpperCase().padStart(2, '0'), x + bw / 2, y + bh / 2 - 2 * k, k > 0.5 ? hotc : ink, 'center', 14, 600, false);
              api.mono(g, B[i][0], x + bw / 2, y - 9, mute, 'center', 11, 600);
            });
            api.mono(g, '+' + j, x0 + j * bw + bw / 2, y2 + bh + 12, mute, 'center', 10.5, 400);
          }
          if (hot !== shown) {
            shown = hot;
            out.innerHTML = hot < 0 ? `<span class="mute">${hint}</span>` : `<b class="h">${B[hot][0]}</b> · ${NAMES[B[hot][0]]} = <code>0x${B[hot][1].toString(16).toUpperCase().padStart(2, '0')}</code> · ${api.L({ en: 'in the word: bits', ru: 'в слове: биты' })} ${31 - 8 * hot}–${24 - 8 * hot} · ${api.L({ en: 'in memory: address', ru: 'в памяти: адрес' })} <code>0x9D40000${3 - hot}</code>`;
          }
        }, { height: 180 });
      },
    },
    { type: 'text', html: {
      en: '<p>ABL leaves the display on, and the display engine reads the picture from RAM at <b>0x9D400000</b>: 1080×1920 pixels, 4 bytes each, rows <b>4320</b> bytes apart (1080 × 4). A pixel is a 32-bit word <code>0xAARRGGBB</code> stored lowest byte first, so in memory it reads B, G, R, A. Writing there changes the picture.</p><p>Android\'s <code>/dev/graphics/fb0</code> reports <b>4352</b> bytes per row. That is Android\'s own buffer, a different one. With 4352 here every row would start 32 bytes late.</p>',
      ru: '<p>ABL оставляет дисплей включённым, и движок дисплея читает картинку из RAM по адресу <b>0x9D400000</b>: 1080×1920 пикселей по 4 байта, строки через <b>4320</b> байт (1080 × 4). Пиксель — это 32-битное слово <code>0xAARRGGBB</code>, записанное младшим байтом вперёд, так что в памяти байты идут в порядке B, G, R, A. Запись в эту память меняет картинку.</p><p>Android в <code>/dev/graphics/fb0</code> сообщает другое число, <b>4352</b> байта на строку, но относится оно к собственному буферу Android. Если взять 4352 здесь, каждая строка начиналась бы на 32 байта позже, чем нужно.</p>',
    } },
    { type: 'details', kind: 'phone', title: { en: 'Screen size and the splash region', ru: 'Размер экрана и область заставки' }, blocks: [
      { type: 'code', lang: 'console', code: "$ wm size\nPhysical size: 1080x1920\n$ su -c 'ls /sys/firmware/devicetree/base/reserved-memory/ | grep -e splash -e ramoops'\nramoops_mem@ac000000\nsplash_region@9d600000\n$ su -c 'xxd /sys/firmware/devicetree/base/reserved-memory/splash_region@9d600000/reg'\n00000000: 0000 0000 9d40 0000 0000 0000 0240 0000  .....@.......@..\n$ su -c 'cat /sys/class/graphics/fb0/stride'\n4352" },
      { type: 'text', html: {
        en: '<p>The node is named <code>@9d600000</code>, but its <code>reg</code> says start <code>0x9D400000</code>, size <code>0x2400000</code> (36 MB). <code>reg</code> is the one that counts. <code>splash_region</code> is Qualcomm\'s name; on other phones look for a reserved-memory node with <code>splash</code>, <code>cont_splash</code> or <code>framebuffer</code> in its name. The last command is Android\'s buffer, the 4352 one.</p>',
        ru: '<p>Узел называется <code>@9d600000</code>, но его <code>reg</code> говорит: начало <code>0x9D400000</code>, размер <code>0x2400000</code> (36 МБ). Верить надо <code>reg</code>. <code>splash_region</code> — имя от Qualcomm; на других телефонах ищите в reserved-memory узел со словами <code>splash</code>, <code>cont_splash</code> или <code>framebuffer</code> в имени. Последняя команда показывает stride буфера Android, те самые 4352.</p>',
      } },
    ] },
    { type: 'details', kind: 'code', title: { en: '<code>put_pixel</code>: one volatile write', ru: '<code>put_pixel</code>: одна volatile-запись' }, blocks: [
      { type: 'code', from: 'ch00:crates/drivers/simplefb/src/lib.rs', lines: '23-35,62-68', notes: {
        '25-27': { en: 'Where pixel (x, y) is: skip <code>y</code> whole rows, then <code>x</code> pixels of 4 bytes. <code>const fn</code>: the compiler may compute it at build time.', ru: 'Где пиксель (x, y): пропустить <code>y</code> целых строк, потом <code>x</code> пикселей по 4 байта. <code>const fn</code>: компилятор может вычислить это при сборке.' },
        '33-35': { en: 'Pack a colour: alpha <code>FF</code> (opaque), then red, green, blue, each shifted into its byte.', ru: 'Упаковать цвет: альфа <code>FF</code> (непрозрачно), потом красный, зелёный, синий, каждый сдвинут в свой байт.' },
        '62-65': { en: 'Ignore pixels off-screen.', ru: 'Пиксели за краем экрана игнорируются.' },
        '66-67': { en: '<code>addr as *mut u32</code> turns a number into a pointer to a 32-bit value. <code>unsafe</code>: the compiler cannot check that the address is valid, the code vouches for it. <code>write_volatile</code>: the write happens exactly as written; nothing in the program reads it back, so an ordinary write could be dropped, but the display engine reads it.', ru: '<code>addr as *mut u32</code> превращает число в указатель на 32-битное значение. <code>unsafe</code>: компилятор не может проверить, что адрес правильный, за это ручается код. <code>write_volatile</code>: запись выполняется ровно как написано; в программе её никто не читает, и обычную запись компилятор мог бы выбросить, а читает её движок дисплея.' },
      } },
      { type: 'code', from: 'ch00:crates/board/cheeseburger/src/lib.rs', lines: '9-33' },
    ] },

    { type: 'h', id: 'panel', text: { en: 'The panel changes its picture only when it receives a frame', ru: 'Панель меняет картинку, только когда получает кадр' } },
    { type: 'text', html: {
      en: '<p>Phone panels come in two kinds. A video-mode panel has no picture memory of its own: the display engine streams the picture to it about 60 times a second, so a change in the framebuffer shows up by itself. A command-mode panel keeps its own copy of the picture and shows it until it receives a new frame; between frames the link to it can rest, which saves power. With such a panel, writing pixels into RAM is not enough: something has to send a frame.</p><p>This phone\'s panel, a Samsung S6E3FA5, works in command mode. Frames reach it from the display engine over DSI, the serial link between them. The engine sends frames by itself when autorefresh is on (bit 31 of <code>AUTOREFRESH_CONFIG</code> in a ping-pong block), or once per write of 1 to a <code>START</code> register. The kernel reads all four autorefresh registers and writes <code>START</code> only if all four are off: a manual <code>START</code> with autorefresh running overloads the DSI link.</p>',
      ru: '<p>Панели телефонов бывают двух видов. У панели видеорежима нет своей памяти под картинку: движок дисплея гонит ей картинку примерно 60 раз в секунду, и всё, что изменилось во фреймбуфере, появляется на экране само. Панель командного режима хранит свою копию картинки и показывает её, пока не получит новый кадр; между кадрами линия к ней может простаивать, и это экономит энергию. С такой панелью мало записать пиксели в RAM: кто-то должен отправить кадр.</p><p>В этом телефоне стоит панель Samsung S6E3FA5, и работает она в командном режиме. Кадры приходят к ней от движка дисплея по DSI, последовательной линии между ними. Движок шлёт кадры сам, если включено автообновление (бит 31 в <code>AUTOREFRESH_CONFIG</code> блока ping-pong), либо отправляет по одному кадру на каждую запись единицы в регистр <code>START</code>. Ядро читает все четыре регистра автообновления и пишет в <code>START</code>, только если все четыре выключены: ручной <code>START</code> при работающем автообновлении перегружает линию DSI.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'Memory, display engine, panel', ru: 'Память, движок дисплея, панель' },
      caption: { en: 'The CPU writes pixels into the framebuffer; only a frame carries them to the panel. Switch autorefresh off to see the panel keep its old picture.', ru: 'Процессор пишет пиксели во фреймбуфер; на панель они попадают только с кадром. Выключите автообновление, и панель останется со старой картинкой.' },
      setup(el, api) {
        const LOGO = 'rgb(40, 40, 44)';
        const st = { auto: true, fb: LOGO, panel: LOGO, frames: 0, msg: null, pulse: -1, carry: LOGO };
        const T = api.L({
          en: { cpu: 'CPU (the kernel)', fb: 'framebuffer', fbA: 'RAM 0x9D400000', eng: 'display engine', reg: 'AUTOREFRESH_CONFIG', panel: 'panel', panelA: 'its own memory', dsi: 'DSI', frames: 'frames sent' },
          ru: { cpu: 'процессор (ядро)', fb: 'фреймбуфер', fbA: 'RAM 0x9D400000', eng: 'движок дисплея', reg: 'AUTOREFRESH_CONFIG', panel: 'панель', panelA: 'своя память', dsi: 'DSI', frames: 'кадров отправлено' },
        });
        const M = api.L({
          en: { start: 'ABL left autorefresh on. Write blue pixels, then let a vsync pass.', wrote: 'Blue pixels are in RAM. The panel still shows its old picture until a frame arrives.', vsyncOn: 'Vsync: autorefresh is on, so the engine sent a frame by itself.', vsyncOff: 'Vsync: autorefresh is off, so nothing was sent. The panel keeps its old picture.', kick: 'Kick-off: START = 1, the engine sent exactly one frame.', kickBlocked: 'The kernel does not kick while autorefresh runs: a manual START then overloads the DSI link. Nothing sent.', same: 'Panel and memory now match.' },
          ru: { start: 'ABL оставил автообновление включённым. Запишите синие пиксели и дождитесь vsync.', wrote: 'Синие пиксели в RAM. Панель показывает старую картинку, пока не придёт кадр.', vsyncOn: 'Vsync: автообновление включено, движок сам отправил кадр.', vsyncOff: 'Vsync: автообновление выключено, ничего не отправлено. Панель держит старую картинку.', kick: 'Пинок: START = 1, движок отправил ровно один кадр.', kickBlocked: 'Ядро не пинает, пока работает автообновление: ручной START тогда перегружает линию DSI. Ничего не отправлено.', same: 'Панель и память теперь совпадают.' },
        });
        const out = api.readout(el);
        let loop = null;
        const arrive = () => { st.pulse = -1; st.panel = st.carry; st.frames++; f.redraw(); say(); };
        const send = () => {
          st.carry = st.fb;
          if (loop) loop.stop();
          if (api.print || matchMedia('(prefers-reduced-motion: reduce)').matches) { arrive(); return; }
          st.pulse = 0;
          loop = api.loop(dt => { st.pulse += dt / 0.7; if (st.pulse >= 1) { arrive(); return false; } f.redraw(); });
        };
        const say = extra => { if (extra) st.msg = extra; out.innerHTML = `${st.msg || M.start}${st.panel === st.fb && st.fb !== LOGO && st.pulse < 0 ? ' <b class="h">' + M.same + '</b>' : ''}`; };
        const f = api.fig(el, (g, W, H, f) => {
          const narrow = W < 600;
          const boxes = narrow
            ? [[10, 8, W - 20, 44], [10, 72, W - 20, 54], [10, 146, W - 20, 54], [10, 220, W - 20, 54]]
            : (() => { const w = (W - 20 - 3 * 34) / 4; return [0, 1, 2, 3].map(i => [10 + i * (w + 34), 20, w, 130]); })();
          const ink = api.css('--ink'), mute = api.css('--mute'), acc = api.css('--accent'), hotc = api.css('--hot'), line = api.css('--line');
          const p = f.at;
          const hov = boxes.map(b => api.inRect(p, b[0], b[1], b[2], b[3]));
          const draw = (i, title, sub, swatch, sub2, val) => {
            const [x, y, w, h] = boxes[i];
            const k = f.anim('b' + i, hov[i] ? 1 : 0);
            g.beginPath(); g.roundRect(x, y - 2 * k, w, h, 6); g.fillStyle = api.css('--card'); g.fill();
            g.strokeStyle = api.mix(line, hotc, k * 0.8); g.lineWidth = 1.2; g.stroke();
            const sx = narrow ? x + w - 64 : x + 10, sy = narrow ? y + 8 : y + h - 46, sw = narrow ? 54 : w - 20, sh = narrow ? h - 16 : 36;
            if (swatch) { g.fillStyle = swatch; g.fillRect(sx, sy - 2 * k, sw, sh); }
            api.text(g, title, x + 10, y + (narrow ? 15 : 18) - 2 * k, ink, 'left', 13, 600);
            if (sub) api.mono(g, narrow && val ? `${sub} = ${val}` : sub, x + 10, y + (narrow ? 33 : 37) - 2 * k, sub2 || mute, 'left', 11, 500);
            if (val && !narrow) api.mono(g, '= ' + val, x + 10, y + 55 - 2 * k, sub2 || mute, 'left', 12, 600);
          };
          draw(0, T.cpu, 'write_volatile', null);
          draw(1, T.fb, T.fbA, st.fb);
          draw(2, T.eng, T.reg, null, st.auto ? acc : mute, st.auto ? '0x80000001' : '0x00000000');
          draw(3, T.panel, T.panelA, st.panel);
          const link = (a, b, label, hot) => {
            const A = boxes[a], B = boxes[b];
            const s = narrow ? [A[0] + 40, A[1] + A[3] + 2] : [A[0] + A[2] + 3, A[1] + A[3] / 2];
            const e = narrow ? [B[0] + 40, B[1] - 3] : [B[0] - 3, B[1] + B[3] / 2];
            api.arrow(g, s, e, hot ? hotc : mute, 1.4);
            if (label) api.mono(g, label, narrow ? s[0] + 10 : (s[0] + e[0]) / 2, narrow ? (s[1] + e[1]) / 2 : s[1] + 13, mute, narrow ? 'left' : 'center', 10.5, 500);
            return [s, e];
          };
          link(0, 1, '');
          link(1, 2, '');
          const [s, e] = link(2, 3, T.dsi, st.pulse >= 0);
          if (st.pulse >= 0) { const q = Math.min(1, st.pulse); const x = s[0] + (e[0] - s[0]) * q, y = s[1] + (e[1] - s[1]) * q; g.fillStyle = st.carry; g.strokeStyle = hotc; g.lineWidth = 2; g.beginPath(); g.rect(x - 9, y - 7, 18, 14); g.fill(); g.stroke(); }
          api.text(g, `${T.frames}: ${st.frames}`, W - 10, H - 12, mute, 'right', 12, 400);
        }, { height: el.clientWidth < 600 ? 300 : 190 });
        const c = api.controls(el);
        c.seg({ label: { en: 'Autorefresh', ru: 'Автообновление' }, options: [[true, { en: 'on', ru: 'вкл' }], [false, { en: 'off', ru: 'выкл' }]], value: true, onChange: v => { st.auto = v; f.redraw(); say(); } });
        c.button({ label: { en: 'CPU writes blue pixels', ru: 'Процессор пишет синие пиксели' }, onClick: () => { st.fb = TEAL; f.redraw(); say(M.wrote); } });
        c.button({ label: { en: 'Next vsync', ru: 'Следующий vsync' }, primary: true, onClick: () => { if (st.auto) { send(); say(M.vsyncOn); } else say(M.vsyncOff); f.redraw(); } });
        c.button({ label: { en: 'Kick: START = 1', ru: 'Пинок: START = 1' }, onClick: () => { if (st.auto) say(M.kickBlocked); else { send(); say(M.kick); } f.redraw(); } });
        say();
      },
    },
    { type: 'details', kind: 'phone', title: { en: 'Is your panel in command mode?', ru: 'В командном ли режиме ваша панель?' }, blocks: [
      { type: 'code', lang: 'console', code: "$ su -c 'grep panel_name /sys/class/graphics/fb0/msm_fb_panel_info'\npanel_name=samsung s6e3fa5 1080p cmd mode dsi panel" },
      { type: 'text', html: {
        en: '<p><code>cmd mode</code> is a command-mode panel; <code>video mode</code> is a panel fed continuously, which shows new pixels with no kick. The file belongs to Qualcomm\'s display driver (<code>msm_fb</code>); other chips name the panel elsewhere, often in the device tree under the display node.</p>',
        ru: '<p><code>cmd mode</code> — панель командного режима; <code>video mode</code> — панель с непрерывным потоком, которая показывает новые пиксели без пинка. Файл принадлежит драйверу дисплея Qualcomm (<code>msm_fb</code>); на других чипах имя панели лежит в другом месте, часто в дереве устройств под узлом дисплея.</p>',
      } },
    ] },
    { type: 'details', kind: 'code', title: { en: 'Autorefresh and kick-off', ru: 'Автообновление и пинок' }, blocks: [
      { type: 'code', from: 'ch00:crates/drivers/mdss/src/lib.rs', lines: '27-38,55-73', notes: {
        '27-28': { en: 'Bit 31 of <code>AUTOREFRESH_CONFIG</code>: the engine re-sends frames by itself.', ru: 'Бит 31 регистра <code>AUTOREFRESH_CONFIG</code>: движок сам пересылает кадры.' },
        '30-33': { en: '<code>0x0C901000 + 0x70000 + n × 0x800 + 0x30</code> → <code>0x0C971030</code> for block 0. A unit test checks it against the addresses in mainline Linux (<code>dpu_3_0_msm8998.h</code>).', ru: '<code>0x0C901000 + 0x70000 + n × 0x800 + 0x30</code> → <code>0x0C971030</code> для блока 0. Юнит-тест сверяет это с адресами в основном Linux (<code>dpu_3_0_msm8998.h</code>).' },
        '61-64': { en: 'Is any of the 4 blocks re-sending frames by itself?', ru: 'Пересылает ли кадры сам хоть один из 4 блоков?' },
        '66-73': { en: 'Send one frame through control path <code>ctl</code>.', ru: 'Отправить один кадр через путь управления <code>ctl</code>.' },
      } },
      { type: 'code', from: 'ch00:crates/kernel/src/report.rs', lines: '89-93' },
    ] },
    { type: 'details', kind: 'more', title: { en: 'Reading a register of a powered-off block can hang the bus', ru: 'Чтение регистра выключенного блока может подвесить шину' }, blocks: [
      { type: 'text', html: {
        en: '<p><code>Dpu::new</code> is <code>unsafe</code> with a stated rule: the display engine must be running with its clocks on. On Qualcomm chips a read from a block whose clock is off does not return garbage; it can stall the bus and freeze the CPU. The reads here are safe only because ABL left the display running.</p>',
        ru: '<p><code>Dpu::new</code> — <code>unsafe</code> с явным правилом: движок дисплея должен работать, и его тактирование должно быть включено. На чипах Qualcomm чтение из блока с выключенным тактированием не возвращает мусор, а может застопорить шину и подвесить процессор. Здесь читать эти регистры безопасно только потому, что ABL оставил дисплей работающим.</p>',
      } },
    ] },

    { type: 'h', id: 'squares', text: { en: 'Numbers go on screen as rows of 32 squares', ru: 'Числа выводятся строками из 32 квадратиков' } },
    {
      type: 'widget',
      title: { en: 'A bit-row decoder', ru: 'Расшифровщик строки битов' },
      caption: { en: 'The same 32 squares the kernel draws, in its colours and spacing.', ru: 'Те же 32 квадратика, что рисует ядро, в его цветах и с его промежутками.' },
      setup(el, api) {
        let v = 0x83200000;
        const out = api.readout(el);
        const geo = W => {
          const two = W < 560;
          const per = two ? 16 : 32;
          const units = per * 28 + (per / 8 - 1) * 8 - 4;
          const u = Math.min(1.2, (W - 32) / units);
          return { two, u, x0: (W - units * u) / 2, y0: 22, rowGap: 24 * u + 40 };
        };
        const at = (i, G) => {
          const j = G.two ? i % 16 : i, r = G.two ? Math.floor(i / 16) : 0;
          return [G.x0 + (j * 28 + Math.floor(j / 8) * 8) * G.u, G.y0 + r * G.rowGap];
        };
        const pick = (x, y) => {
          const G = geo(f.W);
          for (let i = 0; i < 32; i++) {
            const [sx, sy] = at(i, G);
            if (x >= sx - 2 && x <= sx + 24 * G.u + 2 && y >= sy - 2 && y <= sy + 24 * G.u + 2) return i;
          }
          return -1;
        };
        const paint = () => {
          const b = Course.kit.bits(v);
          out.innerHTML = `<code>${b.replace(/(.{4})(?=.)/g, '$1 ').replace(/(.{9}) /g, '$1  ')}</code><br>= <b class="h">0x${(v >>> 0).toString(16).toUpperCase().padStart(8, '0')}</b> = <b>${api.dec(v >>> 0)}</b>`;
        };
        const f = api.fig(el, (g, W, H, f) => {
          const G = geo(W), u = G.u;
          const rows = G.two ? 2 : 1;
          const bh = G.y0 + (rows - 1) * G.rowGap + 24 * u + 34;
          g.beginPath(); g.roundRect(G.x0 - 16, 4, W - 2 * (G.x0 - 16), bh, 8); g.fillStyle = TEAL; g.fill();
          const p = f.ptr;
          const hov = p.in ? pick(p.x, p.y) : -1;
          for (let i = 0; i < 32; i++) {
            const [sx, sy] = at(i, G);
            const bit = (v >>> (31 - i)) & 1;
            const k = f.anim('h' + i, hov === i ? 1 : 0);
            g.fillStyle = bit ? ONE : api.mix(ZERO, 'rgb(60, 120, 140)', 0.7 * k);
            g.fillRect(sx, sy - 2 * k, 24 * u, 24 * u);
            if (i % 4 === 0) {
              const nib = (v >>> (28 - i)) & 15;
              api.mono(g, nib.toString(16).toUpperCase(), sx + 54 * u, sy + 24 * u + 13, 'rgb(170, 210, 220)', 'center', 12, 600, false);
            }
            if (k > 0.05) api.mono(g, `${api.L({ en: 'bit', ru: 'бит' })} ${31 - i}`, sx + 12 * u, sy - 10, 'rgb(220, 240, 245)', 'center', 11, 500, false);
          }
        }, { height: el.clientWidth < 560 ? 140 : 96, onTap: (x, y) => { const i = pick(x, y); if (i >= 0) { v = (v ^ (1 << (31 - i))) >>> 0; paint(); } } });
        f.canvas.style.cursor = 'pointer';
        const c = api.controls(el);
        c.button({ label: { en: 'All dark', ru: 'Все тёмные' }, onClick: () => { v = 0; paint(); f.redraw(); } });
        paint();
      },
    },
    { type: 'text', html: {
      en: '<p>The kernel has no font, so each number is drawn as a row of 32 squares, highest bit on the left, lit for 1. A wider gap after every 8 makes the squares easier to count. Four squares are one hex digit. The decoder above starts with row 2 of the photo: squares 1, 7, 8 of the first byte and 3 of the second, <b>0x83200000</b>.</p>',
      ru: '<p>Шрифта у ядра нет, поэтому каждое число рисуется строкой из 32 квадратиков: старший бит слева, светлый квадратик значит 1. После каждых восьми промежуток шире, так их легче считать. Четыре квадратика дают одну шестнадцатеричную цифру. В расшифровщике выше изначально набрана строка 2 с фото: светлые квадратики 1, 7 и 8 в первом байте и 3 во втором, то есть <b>0x83200000</b>.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: '<code>draw_bits</code> and the boot report', ru: '<code>draw_bits</code> и отчёт о загрузке' }, blocks: [
      { type: 'code', from: 'ch00:crates/gfx/src/lib.rs', lines: '56-67', notes: {
        '60': { en: '<code>fb: &amp;mut impl Framebuffer</code>: any type that implements the <code>Framebuffer</code> trait (a Rust interface). So the function runs in unit tests on the computer with a fake framebuffer.', ru: '<code>fb: &amp;mut impl Framebuffer</code>: любой тип, реализующий трейт (интерфейс Rust) <code>Framebuffer</code>. Поэтому функция работает в юнит-тестах на компьютере с поддельным фреймбуфером.' },
        '61-62': { en: 'Square <code>i</code> from the left shows bit <code>31 − i</code>.', ru: 'Квадратик <code>i</code> слева показывает бит <code>31 − i</code>.' },
        '63': { en: 'Lit or dark.', ru: 'Светлый или тёмный.' },
        '64': { en: 'Each square is <code>cell + gap</code> to the right of the last; after every 8, an extra <code>2 × gap</code>.', ru: 'Каждый квадратик на <code>cell + gap</code> правее предыдущего; после каждых 8 — ещё <code>2 × gap</code>.' },
        '65': { en: 'Draw it.', ru: 'Нарисовать.' },
      } },
      { type: 'code', from: 'ch00:crates/kernel/src/report.rs', lines: '13-19,27-38', notes: {
        '13-15': { en: 'The three backgrounds. Blue is RGB (0x00, 0x38, 0x48).', ru: 'Три фона. Синий — RGB (0x00, 0x38, 0x48).' },
        '17-19': { en: 'Rows start 80 px from the left and 400 px from the top, 64 px apart.', ru: 'Строки начинаются в 80 px от левого края и 400 px от верхнего, через 64 px.' },
        '28-30': { en: 'Rows 1 and 2: the exception level and the device-tree address that <code>boot.S</code> passed in.', ru: 'Строки 1 и 2: уровень исключений и адрес дерева устройств, которые передал <code>boot.S</code>.' },
        '31-34': { en: 'Rows 3–6: each ping-pong block\'s autorefresh register, read from the hardware.', ru: 'Строки 3–6: регистр автообновления каждого блока ping-pong, прочитанный из железа.' },
        '35': { en: 'Row 7: the watchdog\'s enable register.', ru: 'Строка 7: регистр включения сторожевого таймера.' },
        '36-37': { en: 'Make sure a frame reaches the panel, then sleep forever.', ru: 'Убедиться, что кадр дойдёт до панели, и уснуть навсегда.' },
      } },
    ] },

    { type: 'h', id: 'answer', text: { en: 'The phone answered: EL1, 0x83200000, 0x80000001, watchdog off', ru: 'Ответ телефона: EL1, 0x83200000, 0x80000001, watchdog выключен' } },
    { type: 'code', lang: 'console', title: { en: 'cargo xtask boot, the phone in fastboot mode', ru: 'cargo xtask boot, телефон в режиме fastboot' }, code: "Sending 'boot.img' (12 KB)  OKAY\nBooting  OKAY [10.094s]" },
    { type: 'text', html: {
      en: '<p>The 10 seconds are ABL\'s warning screen about the unlocked bootloader. After it the screen showed the seven rows of squares, and the phone did not reset. The background is RGB (0x00, 0x38, 0x48); on the photo at the top it looks brighter and bluer.</p>',
      ru: '<p>10 секунд в выводе — это время, пока ABL показывает предупреждение о разблокированном загрузчике. После него на экране появились семь строк квадратиков, и телефон не перезагрузился. Цвет фона — RGB (0x00, 0x38, 0x48); на фото в начале главы он получился светлее и синее.</p>',
    } },
    { type: 'table', head: [{ en: 'Row', ru: 'Строка' }, { en: 'Lit squares', ru: 'Светлые квадратики' }, { en: 'Value', ru: 'Значение' }, { en: 'Meaning', ru: 'Смысл' }], rows: [
      [{ en: '1 exception level', ru: '1 уровень исключений' }, { en: 'the last one', ru: 'последний' }, '<code>1</code>', { en: 'the kernel runs at EL1, the normal kernel level', ru: 'ядро работает на EL1, обычном уровне ядра' }],
      [{ en: '2 device tree', ru: '2 дерево устройств' }, { en: '1, 7, 8 of byte 1; 3 of byte 2', ru: '1, 7, 8 байта 1; 3 байта 2' }, '<code>0x83200000</code>', { en: 'the tree was accepted and lies where ABL puts it', ru: 'дерево принято и лежит там, куда его кладёт ABL' }],
      [{ en: '3 ping-pong 0', ru: '3 ping-pong 0' }, { en: 'the first and the last', ru: 'первый и последний' }, '<code>0x80000001</code>', { en: 'autorefresh on, a frame every vsync: pixels appear with no kick', ru: 'автообновление включено, кадр на каждый vsync: пиксели появляются без пинка' }],
      [{ en: '4–6 ping-pong 1–3', ru: '4–6 ping-pong 1–3' }, { en: 'none', ru: 'ни одного' }, '<code>0</code>', { en: 'unused', ru: 'не используются' }],
      [{ en: '7 watchdog', ru: '7 watchdog' }, { en: 'none', ru: 'ни одного' }, '<code>0</code>', { en: 'off, so the phone does not reset by itself', ru: 'выключен, поэтому телефон сам не перезагружается' }],
    ] },

    { type: 'h', id: 'crates', text: { en: 'Seven crates; drivers know only traits', ru: 'Семь крейтов; драйверы знают только трейты' } },
    {
      type: 'widget',
      title: { en: 'The workspace', ru: 'Workspace' },
      caption: { en: 'An arrow means “depends on”. Blue crates run on the phone without the standard library; the dashed grey one runs on the computer. The board crate uses only the framebuffer layout type from simplefb (dashed arrow).', ru: 'Стрелка значит «зависит от». Синие крейты работают на телефоне без стандартной библиотеки; пунктирный серый работает на компьютере. Крейт платы берёт у simplefb только тип раскладки фреймбуфера (пунктирная стрелка).' },
      setup(el, api) {
        const nodes = [
          { k: 'kernel', name: 'kernel', x: 0.42, y: 0 }, { k: 'xtask', name: 'xtask', x: 0.9, y: 0, mac: true },
          { k: 'gfx', name: 'gfx', x: 0.05, y: 0.5 }, { k: 'mdss', name: 'mdss', x: 0.26, y: 0.5 }, { k: 'simplefb', name: 'simplefb', x: 0.56, y: 0.5 }, { k: 'cheeseburger', name: 'cheeseburger', x: 0.86, y: 0.5 },
          { k: 'hal', name: 'hal', x: 0.42, y: 1 },
        ];
        const edges = [['kernel', 'gfx'], ['kernel', 'simplefb'], ['kernel', 'mdss'], ['kernel', 'cheeseburger'], ['kernel', 'hal'], ['gfx', 'hal'], ['simplefb', 'hal'], ['mdss', 'hal'], ['cheeseburger', 'simplefb', true], ['xtask', 'cheeseburger']];
        const I = {
          kernel: { en: '<b class="h">kernel</b> · <code>boot.S</code>, the vectors, the report screens; ties it all together. No tests: it is all hardware.', ru: '<b class="h">kernel</b> · <code>boot.S</code>, векторы, экраны-отчёты; связывает всё вместе. Тестов нет: здесь всё — железо.' },
          xtask: { en: '<b class="h">xtask</b> · runs on the computer: <code>flat</code>, <code>arm64</code>, <code>bootimg</code>. 9 tests. Uses the board crate for the load address and the device-tree address.', ru: '<b class="h">xtask</b> · работает на компьютере: <code>flat</code>, <code>arm64</code>, <code>bootimg</code>. 9 тестов. Берёт у крейта платы адрес загрузки и адрес дерева устройств.' },
          gfx: { en: '<b class="h">gfx</b> · <code>clear</code>, <code>fill_rect</code>, <code>draw_bits</code> on any <code>Framebuffer</code>. 5 tests.', ru: '<b class="h">gfx</b> · <code>clear</code>, <code>fill_rect</code>, <code>draw_bits</code> на любом <code>Framebuffer</code>. 5 тестов.' },
          simplefb: { en: '<b class="h">drivers/simplefb</b> · pixels into the bootloader\'s RAM. 4 tests.', ru: '<b class="h">drivers/simplefb</b> · пиксели в RAM загрузчика. 4 теста.' },
          mdss: { en: '<b class="h">drivers/mdss</b> · autorefresh, kick-off. 2 tests.', ru: '<b class="h">drivers/mdss</b> · автообновление, пинок. 2 теста.' },
          cheeseburger: { en: '<b class="h">board/cheeseburger</b> · the phone\'s addresses and <code>cheeseburger.dts</code>: facts only, no code.', ru: '<b class="h">board/cheeseburger</b> · адреса телефона и <code>cheeseburger.dts</code>: только факты, никакого кода.' },
          hal: { en: '<b class="h">hal</b> · <code>trait Framebuffer</code>, <code>Rgb</code>, <code>Reg32</code> (volatile MMIO). Depends on nothing.', ru: '<b class="h">hal</b> · <code>trait Framebuffer</code>, <code>Rgb</code>, <code>Reg32</code> (volatile MMIO). Ни от чего не зависит.' },
        };
        Course.kit.crateMap(el, api, nodes, edges, k => api.L(I[k]));
      },
    },
    { type: 'text', html: {
      en: '<p>A crate is one Rust package; a trait is a Rust interface, a list of functions a type promises to have. Drivers implement traits from <code>hal</code> and do not depend on each other, and only <code>board/cheeseburger</code> knows this phone\'s addresses. Code that does not touch hardware is checked on the computer: <b>20</b> unit tests, <code>cargo fmt</code> and clippy (Rust\'s linter), all run by <code>cargo xtask check</code>. In the tests <code>gfx</code> draws on a <code>Vec</code> of pixels that implements the same <code>Framebuffer</code> trait.</p>',
      ru: '<p>Крейт — это один пакет Rust, а трейт — это интерфейс: список функций, которые тип обязуется реализовать. Драйверы реализуют трейты из <code>hal</code> и друг от друга не зависят, а адреса этого телефона знает только <code>board/cheeseburger</code>. Код, который не трогает железо, проверяется на компьютере: <b>20</b> юнит-тестов, <code>cargo fmt</code> и clippy (линтер Rust) запускаются через <code>cargo xtask check</code>. В тестах <code>gfx</code> рисует на <code>Vec</code> пикселей, который реализует тот же трейт <code>Framebuffer</code>.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: 'A test that checks the bit order', ru: 'Тест, который проверяет порядок битов' }, blocks: [
      { type: 'code', from: 'ch00:crates/gfx/src/lib.rs', lines: '136-150' },
      { type: 'code', from: 'ch00:crates/hal/src/mmio.rs', lines: '14-38', notes: {
        '20-22': { en: '<code>unsafe fn</code>: the caller promises the address really is a register that is safe to touch.', ru: '<code>unsafe fn</code>: вызывающий обещает, что адрес действительно регистр, который безопасно трогать.' },
        '30-32': { en: 'A volatile read: performed exactly once, exactly here.', ru: 'Volatile-чтение: выполняется ровно один раз и ровно здесь.' },
        '35-37': { en: 'A volatile write, same rule.', ru: 'Volatile-запись, то же правило.' },
      } },
    ] },

    { type: 'h', id: 'align', text: { en: 'With the MMU off, an unaligned access faults', ru: 'С выключенным MMU невыровненный доступ — сбой' } },
    { type: 'text', html: {
      en: '<p>When it is on, the MMU does two jobs. It translates the addresses a program uses into physical ones, and it gives every region of memory a type. Ordinary memory may be read in any order, in pieces of any size, through the caches. Device memory is where every access is a command to hardware, so the CPU performs each one exactly as written, and only aligned: a 4-byte access only at an address divisible by 4.</p><p>With the MMU off there is no table of types, and the CPU treats every access as device memory, RAM included. A 4-byte read from an address not divisible by 4 then faults. The compiler emits such reads when it copies memory, so the kernel is built with <code>+strict-align</code>, which forbids them. Rust warns that the flag is unstable.</p>',
      ru: '<p>Когда MMU включён, у него две задачи: переводить адреса, которыми пользуется программа, в физические и назначать каждой области памяти тип. Обычную память можно читать в любом порядке, кусками любого размера и через кэши. В памяти устройства каждое обращение — это команда железу, поэтому процессор выполняет каждое ровно так, как написано, и только выровненным: 4 байта можно читать или писать только по адресу, который делится на 4.</p><p>Когда MMU выключен, таблицы типов нет, и процессор считает памятью устройства всё, включая RAM. Тогда чтение 4 байт по адресу, который не делится на 4, заканчивается сбоем. Компилятор сам вставляет такие чтения, когда копирует память, поэтому ядро собирается с флагом <code>+strict-align</code>, который их запрещает. Rust при этом предупреждает, что флаг нестабильный.</p>',
    } },
    { type: 'code', from: 'ch00:.cargo/config.toml', lines: '4-5' },

    { type: 'h', id: 'run', text: { en: 'Running it', ru: 'Как запустить' } },
    { type: 'text', html: {
      en: '<p>Rust with the <code>aarch64-unknown-none</code> target (<code>rustup target add aarch64-unknown-none</code>), <code>dtc</code> (the device-tree compiler), <code>adb</code> and <code>fastboot</code>, and a phone with an unlocked bootloader. I ran everything on macOS; Rust, <code>adb</code> and <code>fastboot</code> also exist for Windows and Linux. At the git tag <code>ch00</code>:</p>',
      ru: '<p>Понадобятся Rust с целью <code>aarch64-unknown-none</code> (<code>rustup target add aarch64-unknown-none</code>), <code>dtc</code> (компилятор деревьев устройств), <code>adb</code>, <code>fastboot</code> и телефон с разблокированным загрузчиком. Я запускал всё на macOS; Rust, <code>adb</code> и <code>fastboot</code> есть также для Windows и Linux. Команды для git-тега <code>ch00</code>:</p>',
    } },
    { type: 'code', lang: 'sh', code: '$ cargo xtask check\n$ adb reboot bootloader\n$ cargo xtask boot', notes: {
      '1': { en: 'Formatting, clippy for the computer and for the phone, 20 unit tests.', ru: 'Форматирование, clippy для компьютера и для телефона, 20 юнит-тестов.' },
      '2': { en: 'The phone restarts into fastboot mode.', ru: 'Телефон перезагружается в режим fastboot.' },
      '3': { en: 'Builds, prints <code>Image 5568 bytes (needs 0x115c0 in RAM), gzip+dtb 1940 bytes -&gt; …/target/os/boot.img</code>, then runs <code>fastboot boot</code>.', ru: 'Собирает, печатает <code>Image 5568 bytes (needs 0x115c0 in RAM), gzip+dtb 1940 bytes -&gt; …/target/os/boot.img</code>, потом запускает <code>fastboot boot</code>.' },
    } },
    { type: 'details', kind: 'more', title: { en: 'What other screens mean', ru: 'Что значат другие экраны' }, blocks: [
      { type: 'table', head: [{ en: 'What you see', ru: 'Что видно' }, { en: 'What it means', ru: 'Что это значит' }], rows: [
        [{ en: 'Blue screen, rows of squares', ru: 'Синий экран, строки квадратиков' }, { en: 'It ran. On this phone the rows read 1, <code>0x83200000</code>, <code>0x80000001</code>, 0, 0, 0, 0.', ru: 'Запустилось. На этом телефоне строки читаются как 1, <code>0x83200000</code>, <code>0x80000001</code>, 0, 0, 0, 0.' }],
        [{ en: 'Red screen', ru: 'Красный экран' }, { en: 'A CPU exception. Row 1 = entry (4 = a fault in the kernel itself), row 2 = ESR, row 3 = ELR (look the address up with <code>nm</code>), row 4 = FAR.', ru: 'Исключение процессора. Строка 1 — запись (4 — сбой в самом ядре), строка 2 — ESR, строка 3 — ELR (адрес ищется через <code>nm</code>), строка 4 — FAR.' }],
        [{ en: 'Purple screen', ru: 'Фиолетовый экран' }, { en: 'A Rust panic, for example an <code>assert!</code> in a driver.', ru: 'Паника Rust, например <code>assert!</code> в драйвере.' }],
        [{ en: '<code>fastboot</code> reports FAILED', ru: '<code>fastboot</code> пишет FAILED' }, { en: 'ABL rejected the image: check the header version, the page size and the two device-tree numbers.', ru: 'ABL отверг образ: проверьте версию заголовка, размер страницы и два числа в дереве устройств.' }],
        [{ en: 'The logo stays', ru: 'Логотип не уходит' }, { en: 'Either the code never ran, or it ran and no frame reached the panel.', ru: 'Либо код не запустился, либо запустился, но ни один кадр не дошёл до панели.' }],
        [{ en: 'The phone resets after a few seconds', ru: 'Телефон перезагружается через несколько секунд' }, { en: 'Most likely the watchdog, if it runs on that phone.', ru: 'Скорее всего, сторожевой таймер, если на том телефоне он работает.' }],
      ], caption: { en: 'Back to Android: hold the power button for about 10 seconds.', ru: 'Чтобы вернуться в Android, надо подержать кнопку питания около 10 секунд.' } },
    ] },
    { type: 'text', html: {
      en: '<p>There is still no text on the screen, and the numbers are read off the phone by eye.</p>',
      ru: '<p>Текста на экране всё ещё нет, а числа приходится считывать с телефона глазами.</p>',
    } },
  ],
});
}
