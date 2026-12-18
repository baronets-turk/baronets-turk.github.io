{
const FIRST_RUN = "$ cargo xtask run\nSending 'boot.img' (16 KB)                         OKAY [  0.008s]\nBooting                                            OKAY [ 10.094s]\nphone: waiting for our OS to restart into Android\nHello from our OS on the OnePlus 5!\nexception level: EL1\ndevice tree at:  0x83200000\nping-pong 0 autorefresh: 0x80000001\nping-pong 1 autorefresh: 0x00000000\nping-pong 2 autorefresh: 0x00000000\nping-pong 3 autorefresh: 0x00000000\nwatchdog enable: 0x0\ncounter:         19200000 Hz\nPSCI version:    1.0\nrestarting in 3000 ms\nbye";

Course.lesson({
  id: 'ch1', num: 1, label: '1', minutes: 20,
  part: { en: 'Getting control', ru: 'Получаем управление' },
  title: { en: 'A note in memory', ru: 'Записка в памяти' },
  summary: { en: 'The kernel writes a log into RAM that survives a restart, restarts the phone through the firmware, and Android hands the log to the computer.', ru: 'Ядро пишет журнал в RAM, которая переживает перезагрузку, перезагружает телефон через прошивку, и Android отдаёт журнал на компьютер.' },
  blocks: [
    { type: 'lead', log: FIRST_RUN.split('\n').slice(4).join('\n'), logTitle: { en: 'target/os/last-log.txt after the first run', ru: 'target/os/last-log.txt после первого запуска' }, html: {
      en: '<p>After <a href="?ch=ch0">chapter 0</a> the kernel\'s only output is coloured squares. Reading them means taking a photo of the phone and decoding 32 squares per number by eye. That is bearable for a few numbers, not for text.</p><p>The kernel now gets a log. It writes text as it runs; the computer prints it afterwards. The log shown here is from the first run.</p>',
      ru: '<p>После <a href="?ch=ch0">главы 0</a> ядро умеет выводить только цветные квадратики. Чтобы их прочитать, надо сфотографировать телефон и разобрать глазами по 32 квадратика на число. Для нескольких чисел это терпимо, для текста — нет.</p><p>В этой главе у ядра появляется журнал: по ходу работы оно пишет текст, а компьютер потом его печатает. Здесь показан журнал первого запуска.</p>',
    } },
    { type: 'text', html: {
      en: '<p>Text could leave the phone in two ways: a serial port or USB. The serial port is a pair of wires on the board, not reachable without opening the phone. USB needs a driver for the chip\'s USB controller, and the kernel has none. Android, though, has the same problem when its own kernel crashes: a crashing kernel cannot rely on its storage driver to save the last messages. So Linux keeps them in a reserved piece of RAM and picks them up after the restart.</p><p>The kernel can use the same piece of RAM and the same format. After a restart, Android will pick up this text instead of its own. Android shows it as a file, and the computer reads the file over adb. It works because RAM keeps its contents through a restart and Linux looks at that area at every boot. On the computer the command for it is <code>cargo xtask run</code>.</p>',
      ru: '<p>Передать текст с телефона можно двумя способами: через последовательный порт или через USB. Последовательный порт — это пара проводков на плате, и добраться до них можно, только вскрыв телефон. Для USB нужен драйвер USB-контроллера чипа, а у ядра его нет. Но у Android есть похожая проблема: когда падает его собственное ядро, оно уже не может рассчитывать на драйвер хранилища, чтобы сохранить последние сообщения. Поэтому Linux держит их в зарезервированном куске RAM и забирает оттуда после перезагрузки.</p><p>Этим можно воспользоваться: писать в тот же кусок RAM в том же формате, потом перезагрузить телефон, и после загрузки Android подберёт этот текст вместо своего. Android показывает его в виде файла, а компьютер читает файл через adb. Работает это потому, что RAM не теряет содержимое при перезагрузке, а Linux при каждой загрузке заглядывает в эту область. На компьютере для этого есть команда <code>cargo xtask run</code>.</p>',
    } },

    { type: 'h', id: 'ramoops', text: { en: 'Android keeps 2 MB of RAM for crash logs at 0xAC000000', ru: 'Android держит 2 МБ RAM для журналов падений по адресу 0xAC000000' } },
    { type: 'text', html: {
      en: '<p>The Linux feature is called pstore, “persistent store”: after a restart it shows what the previous boot left as files in <code>/sys/fs/pstore</code>. Its RAM variant is ramoops (“oops” is Linux slang for a kernel crash). The device tree lists the area under <code>reserved-memory</code>, so Linux never hands it out for anything else. While Linux runs, it copies its console, the stream of kernel messages, into the area.</p>',
      ru: '<p>В Linux этот механизм называется pstore (persistent store, «постоянное хранилище»): после перезагрузки в <code>/sys/fs/pstore</code> появляются файлы с тем, что осталось от предыдущей загрузки. Вариант pstore, который хранит данные в RAM, называется ramoops («oops» на жаргоне Linux — падение ядра). В дереве устройств эта область записана в <code>reserved-memory</code>, поэтому Linux не отдаёт её ни под что другое. Пока Linux работает, он копирует туда свою консоль, то есть поток сообщений ядра.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'Physical memory, now with the log', ru: 'Физическая память, теперь с журналом' },
      caption: { en: 'The map from <a href="?ch=ch0#s-ch0-load">chapter 0</a> with the ramoops area added (magenta outline). Low addresses on top, not to scale.', ru: 'Карта из <a href="?ch=ch0#s-ch0-load">главы 0</a> с добавленной областью ramoops (малиновая рамка). Младшие адреса сверху, не в масштабе.' },
      setup(el, api) {
        Course.kit.memMap(el, api, [
          ...Course.kit.memRows(0x80083910, 0x80093910, { en: 'The Image: 14 545 bytes of code and data, then the zeroed globals, the log\'s state among them.', ru: 'Image: 14 545 байт кода и данных, за ними обнулённые глобальные переменные, среди них состояние журнала.' }),
          { gap: true },
          { a: 0xAC000000, z: 0xAC17E000, name: { en: 'ramoops: crash-dump records', ru: 'ramoops: записи дампов падений' }, kind: 'log', isNew: true, what: { en: 'Everything the other zones leave: 382 records of 4 KB.', ru: 'Всё, что оставили другие зоны: 382 записи по 4 КБ.' } },
          { a: 0xAC17E000, z: 0xAC1BE000, name: { en: 'ramoops: console, the kernel log', ru: 'ramoops: консоль, журнал ядра' }, kind: 'ours', isNew: true, what: { en: 'A 12-byte header and a ring of 262 132 bytes of text. Android shows it after a restart as <code>console-ramoops-0</code>.', ru: 'Заголовок в 12 байт и кольцо текста на 262 132 байта. Android показывает его после перезагрузки как <code>console-ramoops-0</code>.' } },
          { a: 0xAC1BE000, z: 0xAC200000, name: { en: 'ramoops: ftrace, pmsg, device info', ru: 'ramoops: ftrace, pmsg, device info' }, kind: 'log', isNew: true, what: { en: 'Function traces (4 KB), messages from Android user space (256 KB) and a OnePlus zone (4 KB).', ru: 'Трассы функций (4 КБ), сообщения пользовательского пространства Android (256 КБ) и зона OnePlus (4 КБ).' } },
          { gap: true, name: { en: '… the rest of the 8 GB', ru: '… остальные 8 ГБ' } },
        ]);
      },
    },
    { type: 'text', html: {
      en: '<p>On this phone the area is <b>2 MB at 0xAC000000</b>, with no error correction (<code>ecc: 0/0</code>): plain bytes that any program can write.</p>',
      ru: '<p>На этом телефоне область занимает <b>2 МБ по адресу 0xAC000000</b>. Кодов исправления ошибок в ней нет (<code>ecc: 0/0</code>), то есть это обычные байты, и записать их может любая программа.</p>',
    } },
    { type: 'details', kind: 'phone', title: { en: 'Does your phone have ramoops, and where', ru: 'Есть ли ramoops на вашем телефоне и где он' }, blocks: [
      { type: 'code', lang: 'console', code: "$ su -c 'ls /sys/fs/pstore'\nconsole-ramoops-0\ndevice-info-ramoops-0\npmsg-ramoops-0\n$ su -c 'grep . /sys/module/ramoops/parameters/*'\n/sys/module/ramoops/parameters/console_size:262144\n/sys/module/ramoops/parameters/device_info_size:4096\n/sys/module/ramoops/parameters/dump_oops:1\n/sys/module/ramoops/parameters/ecc:0\n/sys/module/ramoops/parameters/ftrace_size:4096\n/sys/module/ramoops/parameters/mem_address:2885681152\n/sys/module/ramoops/parameters/mem_size:2097152\n/sys/module/ramoops/parameters/mem_type:0\n/sys/module/ramoops/parameters/pmsg_size:262144\n/sys/module/ramoops/parameters/record_size:4096\n$ su -c 'dmesg | grep \"ramoops: attached\"'\n[    0.327120] [    0.327109]@4 ramoops: attached 0x200000@0xac000000, ecc: 0/0" },
      { type: 'text', html: {
        en: '<p>The parameters are in decimal: <code>mem_address</code> 2885681152 = <code>0xAC000000</code>, <code>mem_size</code> 2097152 = 2 MB, <code>console_size</code> 262144 = <code>0x40000</code>. The same area is a reserved-memory node in the device tree:</p>',
        ru: '<p>Параметры напечатаны в десятичном виде: <code>mem_address</code> 2885681152 = <code>0xAC000000</code>, <code>mem_size</code> 2097152 = 2 МБ, <code>console_size</code> 262144 = <code>0x40000</code>. Та же область описана узлом reserved-memory в дереве устройств:</p>',
      } },
      { type: 'code', lang: 'console', code: "$ su -c 'xxd /sys/firmware/devicetree/base/reserved-memory/ramoops_mem@ac000000/reg'\n00000000: 0000 0000 ac00 0000 0000 0000 0020 0000  ............. .." },
      { type: 'text', html: {
        en: '<p>ramoops is part of mainline Linux, so many Android phones have it, each with its own address and sizes. <code>device_info</code> is a OnePlus addition. Reading these files needs root.</p>',
        ru: '<p>ramoops входит в основное ядро Linux, поэтому он есть на многих Android-телефонах, только адрес и размеры у каждого свои. Зону <code>device_info</code> добавила OnePlus. Читать эти файлы может только root.</p>',
      } },
    ] },
    { type: 'details', kind: 'code', title: { en: 'The six numbers in the board crate', ru: 'Шесть чисел в крейте платы' }, blocks: [
      { type: 'code', from: 'ch01:crates/board/cheeseburger/src/lib.rs', lines: '29-38' },
    ] },

    { type: 'h', id: 'survives', text: { en: 'This RAM survives a restart', ru: 'Эта RAM переживает перезагрузку' } },
    { type: 'text', html: {
      en: '<p>The phone\'s RAM is DRAM: each bit is a tiny electric charge that leaks away within milliseconds unless the memory chip refreshes it, and the chip keeps refreshing as long as it has power. A restart, also called a warm reset, resets the CPU and the chips around it but does not cut the RAM\'s power for long, and nothing on the way back up clears all of memory. A full power-off, a cold start, loses everything. So whether a log survives depends on how this phone restarts, and that can be checked.</p>',
      ru: '<p>RAM в телефоне — это DRAM. Каждый бит в ней хранится как крошечный электрический заряд, и он утекает за миллисекунды, если чип памяти его не обновляет; чип обновляет заряды, пока у него есть питание. Перезагрузка (её ещё называют тёплым сбросом) сбрасывает процессор и соседние чипы, но питание RAM надолго не отключает, и при следующем запуске память целиком никто не стирает. После полного выключения (холодный старт) в памяти не остаётся ничего. Так что уцелеет ли журнал, зависит от того, как перезагружается этот телефон. Это можно проверить.</p>',
    } },
    { type: 'text', html: {
      en: '<p>After the <a href="?ch=ch0">chapter 0</a> run I read <code>/sys/fs/pstore/console-ramoops-0</code>. It held the console of the Android that ran before <code>adb reboot bootloader</code>, and its last line was:</p>',
      ru: '<p>После запуска из <a href="?ch=ch0">главы 0</a> я прочитал <code>/sys/fs/pstore/console-ramoops-0</code>. В файле лежала консоль того Android, который работал до <code>adb reboot bootloader</code>, и кончалась она строкой:</p>',
    } },
    { type: 'code', lang: 'console', code: 'reboot: Restarting system' },
    { type: 'text', html: {
      en: '<p>So this area survived the chapter 0 kernel and a restart. If text is written there in the same format, the next Android shows it.</p>',
      ru: '<p>Значит, область пережила и запуск ядра из главы 0, и перезагрузку. Если записать туда текст в том же формате, следующий Android его покажет.</p>',
    } },

    { type: 'h', id: 'zone', text: { en: 'The console zone starts at 0xAC17E000', ru: 'Зона консоли начинается с 0xAC17E000' } },
    {
      type: 'widget',
      title: { en: 'The 2 MB ramoops area, zone by zone', ru: 'Область ramoops в 2 МБ, зона за зоной' },
      caption: { en: 'Widths roughly to scale; the two 4 KB zones are drawn wider to be visible. Below, the console zone enlarged.', ru: 'Ширины примерно в масштабе; две зоны по 4 КБ нарисованы шире, чтобы их было видно. Ниже — зона консоли крупно.' },
      setup(el, api) {
        const Z = [
          { n: { en: 'crash-dump records', ru: 'записи дампов падений' }, s: 0x17E000, what: { en: 'Everything that is left: 0x200000 − 0x40000 − 0x1000 − 0x40000 − 0x1000 = 0x17E000, 382 records of 4 KB.', ru: 'Всё, что осталось: 0x200000 − 0x40000 − 0x1000 − 0x40000 − 0x1000 = 0x17E000, 382 записи по 4 КБ.' } },
          { n: { en: 'console', ru: 'консоль' }, s: 0x40000, ours: true, what: { en: 'The kernel log goes here. Android shows it as <code>console-ramoops-0</code>.', ru: 'Сюда идёт журнал ядра. Android показывает её как <code>console-ramoops-0</code>.' } },
          { n: { en: 'ftrace', ru: 'ftrace' }, s: 0x1000, what: { en: 'Function traces.', ru: 'Трассы функций.' } },
          { n: { en: 'pmsg', ru: 'pmsg' }, s: 0x40000, what: { en: 'Messages written by Android user space.', ru: 'Сообщения пользовательского пространства Android.' } },
          { n: { en: 'device info', ru: 'device info' }, s: 0x1000, what: { en: 'A OnePlus addition.', ru: 'Добавка OnePlus.' } },
        ];
        let a = 0xAC000000; Z.forEach(z => { z.a = a; a += z.s; });
        const out = api.readout(el);
        const hint = '';
        let shown = -2;
        api.fig(el, (g, W, H, f) => {
          const x0 = 8, w = W - 16, y0 = 30, bh = 44, minW = W < 560 ? 22 : 30;
          const raw = Z.map(z => z.s / 0x200000 * w), small = raw.map(r => Math.max(r, minW));
          const extra = small.reduce((s, x) => s + x, 0) - w;
          const ws = small.map((x, i) => i === 0 ? x - extra : x);
          const p = f.at;
          let hot = -1, x = x0;
          const xs = ws.map(v => { const r = x; x += v; return r; });
          Z.forEach((z, i) => { if (api.inRect(p, xs[i], y0, ws[i], bh)) hot = i; });
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          Z.forEach((z, i) => {
            const k = f.anim('z' + i, hot === i ? 1 : 0);
            g.fillStyle = api.mix(z.ours ? api.alpha(acc, 0.55) : api.alpha(mute, 0.18), api.alpha(hotc, 0.4), k);
            g.fillRect(xs[i] + 1, y0 - 3 * k, ws[i] - 2, bh);
            const nm = api.L(z.n);
            if (api.measure(g, nm, 12, 600) < ws[i] - 8) api.text(g, nm, xs[i] + ws[i] / 2, y0 + bh / 2 - 3 * k, ink, 'center', 12, 600, false);
          });
          api.mono(g, '0xAC000000', x0, y0 - 12, mute, 'left', 11, 400);
          api.mono(g, '0xAC17E000', xs[1], y0 + bh + 12, hotc, 'center', 11, 600);
          api.mono(g, '0xAC200000', x0 + w, y0 - 12, mute, 'right', 11, 400);
          const cy = y0 + bh + 44, cx = xs[1], cw = Math.min(W - 16, 560), cxs = Math.max(8, Math.min(cx - 40, W - 8 - cw));
          api.line(g, [xs[1], y0 + bh + 20], [cxs, cy - 4], api.alpha(acc, 0.5), 1, [3, 3]);
          api.line(g, [xs[1] + ws[1], y0 + bh + 2], [cxs + cw, cy - 4], api.alpha(acc, 0.5), 1, [3, 3]);
          const hw = Math.min(56, cw / 9);
          [['sig', '"DBGC"'], ['start', 'u32'], ['size', 'u32']].forEach(([n, t], i) => {
            g.fillStyle = api.alpha(acc, 0.22); g.fillRect(cxs + i * hw + 1, cy, hw - 2, 40);
            api.mono(g, n, cxs + i * hw + hw / 2, cy + 13, ink, 'center', 11, 600, false);
            api.mono(g, t, cxs + i * hw + hw / 2, cy + 28, mute, 'center', 10, 400, false);
            api.mono(g, '+' + i * 4, cxs + i * hw, cy + 52, mute, 'left', 10, 400);
          });
          g.fillStyle = api.alpha(acc, 0.1); g.fillRect(cxs + 3 * hw + 1, cy, cw - 3 * hw - 2, 40);
          const ringLabel = W < 560 ? api.L({ en: 'ring: 262 132 bytes', ru: 'кольцо: 262 132 байта' }) : api.L({ en: 'ring of text: 0x40000 − 12 = 262 132 bytes', ru: 'кольцо текста: 0x40000 − 12 = 262 132 байта' });
          api.text(g, ringLabel, cxs + 3 * hw + (cw - 3 * hw) / 2, cy + 20, ink, 'center', W < 560 ? 11 : 12.5, 500, false);
          api.mono(g, '+12', cxs + 3 * hw, cy + 52, mute, 'left', 10, 400);
          api.mono(g, '+0x40000', cxs + cw, cy + 52, mute, 'right', 10, 400);
          if (hot !== shown) {
            shown = hot;
            const z = Z[hot];
            out.innerHTML = z ? `<b class="h">${api.esc(api.L(z.n))}</b> · <code>${api.hex(z.a)}</code> – <code>${api.hex(z.a + z.s)}</code> · <code>0x${z.s.toString(16).toUpperCase()}</code> = ${api.dec(z.s)} ${api.L({ en: 'bytes', ru: 'байт' })}<br>${api.L(z.what)}` : `<span class="mute">${hint}</span>`;
          }
        }, { height: 200 });
      },
    },
    { type: 'text', html: {
      en: '<p>Linux splits the 2 MB into zones that follow each other from the start: crash-dump records take whatever is left, then the console (256 KB), ftrace, pmsg and OnePlus\'s device-info zone. Left for the dumps: <code>0x200000 − 0x40000 − 0x1000 − 0x40000 − 0x1000</code> = <b>0x17E000</b>. So the console starts at <b>0xAC17E000</b>.</p><p>I first worked it out by hand and got <code>0xAC17F000</code>: one 4 KB zone was missing from the sum. The unit test gave <code>0xAC17E000</code>; I had missed it in the manual calculation.</p>',
      ru: '<p>Linux делит эти 2 МБ на зоны, которые идут подряд от начала области. Первыми стоят записи дампов падений: им достаётся всё, что останется от остальных зон. За ними идут консоль (256 КБ), ftrace, pmsg и зона device info от OnePlus. На дампы остаётся <code>0x200000 − 0x40000 − 0x1000 − 0x40000 − 0x1000</code> = <b>0x17E000</b>, значит, консоль начинается с <b>0xAC17E000</b>.</p><p>Сначала я посчитал это руками и получил <code>0xAC17F000</code>: я пропустил одну зону в 4 КБ. Юнит-тест дал <code>0xAC17E000</code>, вручную я посчитал неверно.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: '<code>console_base</code> and its test', ru: '<code>console_base</code> и его тест' }, blocks: [
      { type: 'code', from: 'ch01:crates/drivers/ramoops/src/lib.rs', lines: '43-48,214-225', notes: {
        '45-48': { en: 'Dumps take what is left; the console starts right after them. <code>const fn</code>: the compiler can work it out at build time.', ru: 'Дампам — что осталось; консоль начинается сразу за ними. <code>const fn</code>: компилятор может вычислить это при сборке.' },
        '216-224': { en: 'The numbers from the phone. <code>assert_eq!</code> fails the test and prints both values if they differ.', ru: 'Числа с телефона. <code>assert_eq!</code> роняет тест и печатает оба значения, если они разные.' },
      } },
    ] },
    { type: 'details', kind: 'phone', title: { en: 'The zone order on another phone', ru: 'Порядок зон на другом телефоне' }, blocks: [
      { type: 'text', html: {
        en: '<p>The sizes come from the parameters above; the order is in <code>fs/pstore/ram.c</code> of the phone\'s kernel. Vendors publish their kernel source under the GPL; for this phone it is <code>github.com/OnePlusOSS/android_kernel_oneplus_msm8998</code>, branch <code>oneplus/QC8998_P_9.0</code>. Its probe function carves the area from the start, in this order:</p>',
        ru: '<p>Размеры берутся из параметров выше, а порядок зон задан в файле <code>fs/pstore/ram.c</code> ядра телефона. Исходники ядра производители публикуют под GPL; для этого телефона они лежат в <code>github.com/OnePlusOSS/android_kernel_oneplus_msm8998</code>, ветка <code>oneplus/QC8998_P_9.0</code>. Функция probe из этого файла нарезает область с начала в таком порядке:</p>',
      } },
      { type: 'code', lang: 'c', title: { en: 'fs/pstore/ram.c (OnePlus kernel 4.4, GPL), abridged', ru: 'fs/pstore/ram.c (ядро OnePlus 4.4, GPL), сокращено' }, code: 'dump_mem_sz = cxt->size\n\t- cxt->console_size\n\t- cxt->ftrace_size\n\t- cxt->device_info_size\n\t- cxt->pmsg_size;\nerr = ramoops_init_przs(dev, cxt, &paddr, dump_mem_sz);\n...\nerr = ramoops_init_prz(dev, cxt, &cxt->cprz, &paddr,\n\t\t       cxt->console_size, 0);\n...\nerr = ramoops_init_prz(dev, cxt, &cxt->fprz, &paddr, cxt->ftrace_size,\n\t\t       LINUX_VERSION_CODE);\n...\nerr = ramoops_init_prz(dev, cxt, &cxt->mprz, &paddr, cxt->pmsg_size, 0);\n...\nerr = ramoops_init_prz(dev, cxt, &cxt->dprz, &paddr,\n\t\t       cxt->device_info_size, 0);', caption: { en: 'Each call takes the next piece at <code>paddr</code> and moves <code>paddr</code> forward: dumps, console, ftrace, pmsg, device info.', ru: 'Каждый вызов берёт следующий кусок от <code>paddr</code> и сдвигает <code>paddr</code> вперёд: дампы, консоль, ftrace, pmsg, device info.' } },
    ] },

    { type: 'h', id: 'format', text: { en: 'A zone is a 12-byte header and a ring of text', ru: 'Зона — это заголовок в 12 байт и кольцо текста' } },
    { type: 'text', html: {
      en: '<p>The console zone is 256 KB, and a kernel may write more than that. Linux keeps it as a ring buffer: text goes in from the start, and when the write position reaches the end it jumps back to the start and overwrites the oldest text. To read a ring back in order, a reader needs two numbers: where the next byte would go and how much of the ring holds text. The zone\'s header holds them.</p>',
      ru: '<p>Зона консоли занимает 256 КБ, а ядро может написать и больше. Поэтому Linux использует её как кольцевой буфер: текст пишется с начала, а когда позиция записи доходит до конца, она возвращается в начало, и новый текст затирает самый старый. Чтобы потом прочитать кольцо по порядку, надо знать два числа: куда ляжет следующий байт и сколько байт кольца занято текстом. Оба хранятся в заголовке зоны.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'A ring of 8 bytes', ru: 'Кольцо из 8 байт' },
      caption: { en: 'Type any text and move the slider to write it byte by byte. The header follows every byte; the bottom line is what Linux copies back. The starting text is the case from the unit test <code>a_full_ring_keeps_the_newest_text_in_order</code>.', ru: 'Введите любой текст и двигайте ползунок, чтобы записывать его байт за байтом. Заголовок меняется после каждого байта; нижняя строка — то, что Linux скопирует обратно. Начальный текст — случай из юнит-теста <code>a_full_ring_keeps_the_newest_text_in_order</code>.' },
      setup(el, api) {
        const CAP = 8;
        let text = '0123456789AB', n = 12;
        const state = () => {
          const ring = Array(CAP).fill(null), when = Array(CAP).fill(-1);
          let start = 0, size = 0;
          for (let i = 0; i < n; i++) { ring[start] = text[i]; when[start] = i; start = (start + 1) % CAP; size = Math.min(size + 1, CAP); }
          const read = ring.slice(start, size).join('') + ring.slice(0, start).join('');
          return { ring, when, start, size, read };
        };
        const out = api.readout(el);
        const f = api.fig(el, (g, W, H, f) => {
          const s = state();
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const cw = Math.min(48, (W - 24) / CAP), x0 = (W - cw * CAP) / 2;
          const hw = Math.min(30, (W - 24) / 12), hx = (W - hw * 12) / 2, hy = 22;
          const head = [0x44, 0x42, 0x47, 0x43, s.start, 0, 0, 0, s.size, 0, 0, 0];
          ['sig', 'start', 'size'].forEach((nm, i) => api.mono(g, nm, hx + i * 4 * hw + 2 * hw, hy - 12, i ? hotc : mute, 'center', 11, 600));
          head.forEach((b, i) => {
            g.fillStyle = api.alpha(i < 4 ? mute : hotc, i < 4 ? 0.15 : 0.12); g.fillRect(hx + i * hw + 1, hy, hw - 2, 24);
            api.mono(g, b.toString(16).padStart(2, '0'), hx + i * hw + hw / 2, hy + 12, b ? ink : mute, 'center', Math.min(12, hw * 0.45), b ? 600 : 400, false);
          });
          const ry = 92;
          const p = f.at;
          let hot = -1;
          for (let i = 0; i < CAP; i++) if (api.inRect(p, x0 + i * cw, ry, cw, cw)) hot = i;
          for (let i = 0; i < CAP; i++) {
            const k = f.anim('c' + i, hot === i ? 1 : 0);
            const x = x0 + i * cw;
            const filled = s.ring[i] !== null, oldest = s.size === CAP && i === s.start;
            g.fillStyle = filled ? api.mix(api.alpha(acc, 0.18), api.alpha(hotc, 0.3), Math.max(k, oldest ? 0.4 : 0)) : 'rgba(0,0,0,0)';
            g.fillRect(x + 1, ry - 2 * k, cw - 2, cw - 2);
            g.setLineDash(filled ? [] : [3, 3]); g.strokeStyle = api.alpha(mute, 0.5); g.lineWidth = 1; g.strokeRect(x + 1.5, ry + 0.5 - 2 * k, cw - 3, cw - 3); g.setLineDash([]);
            if (filled) api.mono(g, s.ring[i], x + cw / 2, ry + cw / 2 - 2 * k, ink, 'center', Math.min(20, cw * 0.5), 600, false);
            api.mono(g, String(i), x + cw / 2, ry - 10, mute, 'center', 10, 400);
          }
          const ax = x0 + s.start * cw + cw / 2;
          api.arrow(g, [ax, ry + cw + 28], [ax, ry + cw + 4], hotc, 1.6);
          api.mono(g, `start = ${s.start}`, ax, ry + cw + 38, hotc, 'center', 11.5, 600);
          const ly = ry + cw + 66;
          api.text(g, api.L({ en: 'Linux reads:', ru: 'Linux читает:' }), x0, ly, mute, 'left', 12.5, 500);
          const a = s.ring.slice(s.start, s.size).join(''), b = s.ring.slice(0, s.start).join('');
          let tx = x0 + api.measure(g, api.L({ en: 'Linux reads:', ru: 'Linux читает:' }), 12.5, 500) + 10;
          api.mono(g, a, tx, ly, acc, 'left', 15, 600); tx += api.measure(g, a, 15, 600, true);
          api.mono(g, b, tx, ly, hotc, 'left', 15, 600);
          if (hot >= 0) {
            const w = s.when[hot];
            api.text(g, w < 0 ? api.L({ en: 'empty: never written', ru: 'пусто: сюда не писали' }) : api.L({ en: `cell ${hot}: byte #${w + 1} of the text`, ru: `ячейка ${hot}: байт №${w + 1} текста` }), W / 2, H - 10, ink, 'center', 12, 500);
          }
          out.innerHTML = `start = <b class="h">${s.start}</b>, size = <b class="h">${s.size}</b> · <code>data[${s.start}..${s.size}]</code> + <code>data[0..${s.start}]</code> = <b>“${api.esc(s.read)}”</b>`;
        }, { height: 250 });
        const c = api.controls(el);
        const sl = c.slider({ label: { en: 'Bytes written', ru: 'Записано байт' }, min: 0, max: text.length, step: 1, value: n, format: v => String(Math.round(v)), onInput: v => { n = Math.round(v); f.redraw(); } });
        c.text({ label: { en: 'Text', ru: 'Текст' }, value: text, maxLength: 24, onInput: v => { text = v; n = v.length; sl.set(n, v.length); f.redraw(); } });
      },
    },
    { type: 'text', html: {
      en: '<p>The header has three 32-bit fields: <code>sig</code> = <b>0x43474244</b>, which in little-endian memory spells <code>DBGC</code>; <code>start</code>, where the next byte goes; <code>size</code>, how many bytes of the ring hold text. The ring follows, <b>262 132</b> bytes.</p><p>At boot Linux checks the header: the signature must match, <code>size</code> must fit the ring, <code>start</code> must not be past <code>size</code>. Then it copies <code>ring[start..size]</code> and then <code>ring[0..start]</code>, oldest text first. If any check fails, Linux wipes the zone. The first run wrote about 330 bytes, so its ring never wrapped.</p>',
      ru: '<p>В заголовке три 32-битных поля: <code>sig</code> = <b>0x43474244</b>, в памяти little-endian это буквы <code>DBGC</code>; <code>start</code> — куда пойдёт следующий байт; <code>size</code> — сколько байт кольца занято текстом. За заголовком идёт само кольцо, <b>262 132</b> байта.</p><p>При загрузке Linux проверяет заголовок: сигнатура должна совпасть, <code>size</code> — не превышать размер кольца, а <code>start</code> — не выходить за <code>size</code>. Если всё сходится, он копирует сначала <code>ring[start..size]</code>, потом <code>ring[0..start]</code>, то есть от старого текста к новому. Если нет, стирает зону. В первом запуске ядро записало около 330 байт, так что до конца кольца запись не дошла.</p>',
    } },
    { type: 'details', kind: 'more', title: { en: 'The header and the check in the Linux source', ru: 'Заголовок и проверка в исходниках Linux' }, blocks: [
      { type: 'code', lang: 'c', title: { en: 'include/linux/pstore_ram.h (Linux, GPL)', ru: 'include/linux/pstore_ram.h (Linux, GPL)' }, code: 'struct persistent_ram_buffer {\n\tuint32_t    sig;\n\tatomic_t    start;\n\tatomic_t    size;\n\tuint8_t     data[0];\n};', numbers: true, notes: {
        '2': { en: 'The signature <code>0x43474244</code>, XOR-ed with the zone\'s number; the console is zone 0, so it stays <code>0x43474244</code>.', ru: 'Сигнатура <code>0x43474244</code>, после XOR с номером зоны; консоль — зона 0, так что сигнатура остаётся <code>0x43474244</code>.' },
        '3': { en: 'Where the next byte of text goes.', ru: 'Куда пойдёт следующий байт текста.' },
        '4': { en: 'How many bytes of the ring hold text; grows until the ring is full.', ru: 'Сколько байт кольца занято текстом; растёт, пока кольцо не заполнится.' },
        '5': { en: 'The ring itself, to the end of the zone.', ru: 'Само кольцо, до конца зоны.' },
      } },
      { type: 'code', lang: 'c', title: { en: 'fs/pstore/ram_core.c, persistent_ram_post_init (Linux, GPL), abridged', ru: 'fs/pstore/ram_core.c, persistent_ram_post_init (Linux, GPL), сокращено' }, code: '\tsig ^= PERSISTENT_RAM_SIG;\n\tif (prz->buffer->sig == sig) {\n\t\tif (buffer_size(prz) > prz->buffer_size ||\n\t\t    buffer_start(prz) > buffer_size(prz))\n\t\t\tpr_info("found existing invalid buffer, size %zu, start %zu\\n",\n\t\t\t\tbuffer_size(prz), buffer_start(prz));\n\t\telse {\n\t\t\tpr_debug("found existing buffer, size %zu, start %zu\\n",\n\t\t\t\t buffer_size(prz), buffer_start(prz));\n\t\t\tpersistent_ram_save_old(prz);\n\t\t\treturn 0;\n\t\t}\n\t} else {\n\t\tpr_debug("no valid data in buffer (sig = 0x%08x)\\n",\n\t\t\t prz->buffer->sig);\n\t}\n\t/* Rewind missing or invalid memory area. */\n\tprz->buffer->sig = sig;\n\tpersistent_ram_zap(prz);', caption: { en: 'The signature must match, <code>size</code> must fit, <code>start</code> must not be past <code>size</code>; then the old text is saved, otherwise the zone is wiped (“zapped”).', ru: 'Сигнатура должна совпасть, <code>size</code> — поместиться, <code>start</code> — не выходить за <code>size</code>; тогда старый текст сохраняется, иначе зона стирается («zap»).' } },
      { type: 'code', lang: 'c', title: { en: 'fs/pstore/ram_core.c, persistent_ram_save_old (Linux, GPL), last lines', ru: 'fs/pstore/ram_core.c, persistent_ram_save_old (Linux, GPL), последние строки' }, code: '\tprz->old_log_size = size;\n\tmemcpy_fromio(prz->old_log, &buffer->data[start], size - start);\n\tmemcpy_fromio(prz->old_log + size - start, &buffer->data[0], start);' },
    ] },

    { type: 'h', id: 'crate', text: { en: 'The ramoops crate writes that format; its tests read it back like Linux', ru: 'Крейт ramoops пишет в этом формате, а его тесты читают записанное так же, как Linux' } },
    { type: 'text', html: {
      en: '<p>The whole format fits in one small crate, <code>drivers/ramoops</code>. It does not know where the zone is; the board crate passes the address. It writes through a trait, <code>Memory</code>. On the phone that is <code>PhysMemory</code>, real RAM written with volatile stores; in the tests it is a plain <code>Vec&lt;u8&gt;</code>. A test helper reads the bytes back the way Linux does, with the same checks and the same two-piece copy. Five tests: the signature spells DBGC, a fresh zone is valid and empty, Linux reads back what was written, a full ring keeps the newest text in order, and the OnePlus console address.</p><p>The header is rewritten after every write.</p>',
      ru: '<p>Весь формат уместился в один маленький крейт, <code>drivers/ramoops</code>. Где находится зона, он не знает: адрес ему передаёт крейт платы. Пишет он через трейт <code>Memory</code>. На телефоне за этим трейтом стоит <code>PhysMemory</code>, настоящая RAM с volatile-записью, а в тестах — обычный <code>Vec&lt;u8&gt;</code>. В тестах есть вспомогательная функция, которая читает байты обратно так же, как Linux: с теми же проверками и тем же копированием в два приёма. Тестов пять: сигнатура читается как DBGC; свежая зона корректна и пуста; Linux прочитает то, что записано; в заполненном кольце остаётся самый новый текст, и по порядку; и проверка адреса консоли на OnePlus.</p><p>Заголовок переписывается после каждой записи.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: '<code>ConsoleZone</code>: the writer', ru: '<code>ConsoleZone</code>: писатель' }, blocks: [
      { type: 'code', from: 'ch01:crates/drivers/ramoops/src/lib.rs', lines: '100-148', notes: {
        '101-105': { en: '<code>ConsoleZone&lt;M: Memory&gt;</code> is generic: <code>M</code> is any type that implements the <code>Memory</code> trait, real RAM on the phone or a <code>Vec</code> in tests. The compiler makes one copy of the code per type.', ru: '<code>ConsoleZone&lt;M: Memory&gt;</code> — обобщённый тип: <code>M</code> — любой тип, реализующий трейт <code>Memory</code>, настоящая RAM на телефоне или <code>Vec</code> в тестах. Компилятор делает по копии кода на каждый тип.' },
        '109-118': { en: 'A fresh, empty log: header with <code>start = 0</code>, <code>size = 0</code>. Whatever the previous Android left there is replaced.', ru: 'Свежий пустой журнал: заголовок со <code>start = 0</code>, <code>size = 0</code>. Всё, что оставил прошлый Android, заменяется.' },
        '126-134': { en: 'The ring, byte by byte. Each byte goes to <code>start</code>; <code>start</code> moves on and wraps to 0 at the end (<code>%</code> = remainder); <code>size</code> grows until the ring is full. Then the header is rewritten.', ru: 'Кольцо, байт за байтом. Каждый байт идёт в <code>start</code>; <code>start</code> сдвигается и в конце обнуляется (<code>%</code> — остаток от деления); <code>size</code> растёт, пока кольцо не заполнится. Потом заголовок переписывается.' },
        '136-140': { en: 'The three header fields, after every write.', ru: 'Три поля заголовка, после каждой записи.' },
        '143-148': { en: '<code>core::fmt::Write</code> is Rust\'s trait for “something text can be formatted into”. Implementing its one function gives <code>write!</code> and <code>{:#x}</code> formatting with no heap.', ru: '<code>core::fmt::Write</code> — трейт Rust «то, во что можно форматировать текст». Реализация его единственной функции даёт <code>write!</code> и форматирование <code>{:#x}</code> без кучи.' },
      } },
      { type: 'code', from: 'ch01:crates/drivers/ramoops/src/lib.rs', lines: '51-66,84-98', notes: {
        '52-66': { en: 'The trait: a length and two ways to store. <code>is_empty</code> has a default body, so implementations get it for free.', ru: 'Трейт: длина и два способа записать. У <code>is_empty</code> есть тело по умолчанию, реализации получают его даром.' },
        '84-98': { en: '<code>impl Memory for PhysMemory</code>: the version for real RAM. <code>write_u32</code> checks that the offset is a multiple of 4: with the MMU off an unaligned access faults (<a href="?ch=ch0#s-ch0-align">chapter 0</a>). Text bytes go one at a time, and one byte is always aligned.', ru: '<code>impl Memory for PhysMemory</code>: вариант для настоящей RAM. <code>write_u32</code> проверяет, что смещение кратно 4: с выключенным MMU невыровненный доступ — сбой (<a href="?ch=ch0#s-ch0-align">глава 0</a>). Байты текста пишутся по одному, а один байт всегда выровнен.' },
      } },
      { type: 'code', from: 'ch01:crates/drivers/ramoops/src/lib.rs', lines: '173-212', notes: {
        '173-185': { en: 'Read the zone back with Linux\'s checks and Linux\'s two-piece copy. <code>None</code> means Linux would wipe the zone.', ru: 'Прочитать зону с проверками Linux и его копированием в два куска. <code>None</code> значит, что Linux стёр бы зону.' },
      } },
    ] },

    { type: 'h', id: 'kprintln', text: { en: '<code>kprintln!</code> writes a line into the zone', ru: '<code>kprintln!</code> пишет строку в зону' } },
    { type: 'text', html: {
      en: '<p>In an ordinary Rust program <code>println!</code> formats a line and hands it to the operating system, which puts it on the terminal. Here there is no operating system to hand it to, so the kernel defines its own macro, <code>kprintln!</code>. A Rust macro is expanded at compile time: <code>kprintln!("x = {}", x)</code> becomes a call that formats <code>x</code> and writes the characters into the ring.</p><p>The kernel keeps one writer in a global, <code>LOG</code>, and <code>kprintln!</code> formats straight into it. The kernel has no heap (memory handed out at run time), and none is needed here: <code>format_args!</code> hands the formatter its pieces one by one. There is no lock either: only CPU 0 runs and interrupts are masked, so two writes cannot happen at the same time.</p><p><code>kmain</code> starts the log, reads the numbers of chapter 0 plus two new ones (the counter frequency and the PSCI version), logs them, paints the same blue screen and calls <code>restart()</code>.</p>',
      ru: '<p>В обычной программе на Rust <code>println!</code> форматирует строку и отдаёт её операционной системе, а та выводит её в терминал. Здесь отдавать некому, поэтому в ядре есть свой макрос, <code>kprintln!</code>. Макрос Rust раскрывается при компиляции: <code>kprintln!("x = {}", x)</code> превращается в вызов, который форматирует <code>x</code> и пишет символы в кольцо.</p><p>Объект для записи один: он хранится в глобальной переменной <code>LOG</code>, и <code>kprintln!</code> форматирует текст прямо в него. Кучи (памяти, которая выделяется по ходу работы) в ядре нет, но она здесь и не нужна: <code>format_args!</code> отдаёт форматеру строку по кускам. Блокировки тоже нет: работает только CPU 0, прерывания замаскированы, так что две записи одновременно начаться не могут.</p><p><code>kmain</code> запускает журнал, читает числа из главы 0 и два новых (частоту счётчика и версию PSCI), записывает их в журнал, рисует тот же синий экран и вызывает <code>restart()</code>.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: 'The global log and the macro', ru: 'Глобальный журнал и макрос' }, blocks: [
      { type: 'code', from: 'ch01:crates/kernel/src/log.rs', lines: '4-14,20-39', notes: {
        '10': { en: 'A box that holds the writer, or <code>None</code> before <code>init</code>. <code>UnsafeCell</code> is Rust\'s one legal way to change something through a shared reference.', ru: 'Коробка, где лежит писатель, или <code>None</code> до <code>init</code>. <code>UnsafeCell</code> — единственный законный в Rust способ менять что-то через общую ссылку.' },
        '12': { en: 'A promise to the compiler that sharing <code>LOG</code> between threads is fine. Rust demands it for any global; keeping the promise is the programmer\'s job, hence <code>unsafe</code>.', ru: 'Обещание компилятору, что <code>LOG</code> можно делить между потоками. Rust требует его для любой глобальной переменной; выполнять обещание программисту, отсюда <code>unsafe</code>.' },
        '14': { en: '<code>static</code>: one global at a fixed address for the whole run. It starts empty.', ru: '<code>static</code>: одна глобальная переменная по фиксированному адресу на всё время работы. Сначала пуста.' },
        '20-23': { en: 'Points the writer at <code>0xAC17E000</code>, 256 KB, and starts an empty log there.', ru: 'Направляет писателя на <code>0xAC17E000</code>, 256 КБ, и начинает там пустой журнал.' },
        '26-31': { en: 'Formats straight into the ring. Before <code>init</code> the text is dropped. <code>write_str</code> never fails, so <code>let _ =</code> ignores the result.', ru: 'Форматирует прямо в кольцо. До <code>init</code> текст пропадает. <code>write_str</code> никогда не ошибается, поэтому <code>let _ =</code> игнорирует результат.' },
        '34-39': { en: '<code>macro_rules!</code> defines a macro: code that writes code at compile time. <code>$($arg:tt)*</code> takes whatever is inside the parentheses. <code>format_args!</code> packs the format string and its values without building a string in memory; the outer <code>"{}\\n"</code> adds the newline.', ru: '<code>macro_rules!</code> определяет макрос — код, который пишет код при компиляции. <code>$($arg:tt)*</code> берёт всё, что внутри скобок. <code>format_args!</code> упаковывает строку формата и значения, не собирая строку в памяти; внешний <code>"{}\\n"</code> добавляет перевод строки.' },
      } },
      { type: 'code', from: 'ch01:crates/kernel/src/main.rs', lines: '19-45', notes: {
        '24-25': { en: 'Start the log first, so everything after it is recorded.', ru: 'Сначала запустить журнал, чтобы всё дальнейшее записалось.' },
        '26-28': { en: 'Read the numbers once; write them to the log; paint the blue screen of chapter 0.', ru: 'Прочитать числа один раз; записать их в журнал; нарисовать синий экран главы 0.' },
        '33-38': { en: 'Wait 3 seconds so a person can see the screen, say <code>bye</code>, then ask the firmware to restart the phone.', ru: 'Подождать 3 секунды, чтобы человек успел увидеть экран, сказать <code>bye</code> и попросить прошивку перезагрузить телефон.' },
        '40-45': { en: 'A panic now also writes <code>PANIC: …</code> and restarts, so a crash reaches the computer as text. The exception handler does the same with <code>EXCEPTION vector=… esr=… elr=… far=…</code>. That path has not fired on the phone.', ru: 'Паника теперь тоже пишет <code>PANIC: …</code> и перезагружает, так что падение доходит до компьютера текстом. Обработчик исключений делает то же с <code>EXCEPTION vector=… esr=… elr=… far=…</code>. На телефоне этот путь пока не срабатывал.' },
      } },
      { type: 'code', from: 'ch01:crates/kernel/src/facts.rs', lines: '26-51' },
    ] },

    { type: 'h', id: 'psci', text: { en: 'The firmware restarts the phone on request: PSCI <code>SYSTEM_RESET</code>', ru: 'Прошивка перезагружает телефон по запросу: PSCI <code>SYSTEM_RESET</code>' } },
    { type: 'text', html: {
      en: '<p>Once the log is written, the phone has to restart so Android can read it. Restarting means telling the chip\'s power hardware to reset everything, and how that is done differs from chip to chip. Arm leaves it to the firmware: the secure firmware at EL3 (<a href="?ch=ch0#s-ch0-startup">chapter 0</a>) ships with the chip and knows how to drive that hardware. PSCI is Arm\'s standard list of requests an OS may send it: switch a CPU core on or off, power off, restart. On this phone a restart is one such request; it needs no power driver.</p>',
      ru: '<p>Когда журнал записан, телефон надо перезагрузить, чтобы Android смог его прочитать. Для перезагрузки нужно дать команду железу, которое управляет питанием чипа, а оно на каждом чипе устроено по-своему. В архитектуре Arm эту работу берёт на себя прошивка: защищённая прошивка на EL3 (<a href="?ch=ch0#s-ch0-startup">глава 0</a>) поставляется вместе с чипом и умеет с этим железом обращаться. PSCI — это стандартный список запросов от Arm, которые ОС может ей слать: включить или выключить ядро процессора, выключить питание, перезагрузить. На этом телефоне перезагрузка — один такой запрос, и свой драйвер питания ядру для неё не нужен.</p>',
    } },
    {
      type: 'widget',
      title: { en: 'Privilege levels and a call that goes down', ru: 'Уровни привилегий и вызов, который идёт вниз' },
      caption: { en: 'More privilege further down. The two PSCI requests the kernel sends, and where each goes.', ru: 'Чем ниже, тем больше привилегий. Два запроса PSCI, которые шлёт ядро, и куда идёт каждый.' },
      setup(el, api) {
        const LV = [
          { n: 'EL0', who: { en: 'apps: nothing runs here', ru: 'приложения: здесь ничего не работает' } },
          { n: 'EL1', who: { en: 'the kernel', ru: 'ядро' }, ours: true },
          { n: 'EL2', who: { en: 'Qualcomm\'s hypervisor: lets the call through', ru: 'гипервизор Qualcomm: пропускает вызов' } },
          { n: 'EL3', who: { en: 'secure monitor (firmware): implements PSCI', ru: 'монитор безопасности (прошивка): реализует PSCI' } },
        ];
        const st = { kind: null, t: -1, done: false };
        const out = api.readout(el);
        const MSG = api.L({
          en: { idle: 'Choose a request.', ver: '<code>x0 = 0x84000000; smc #0</code> → EL3 answers in <code>x0</code>: <b class="h">0x00010000</b>, major 1, minor 0: PSCI 1.0.', reset: '<code>x0 = 0x84000009; smc #0</code> → never returns: the phone restarts, and the bootloader starts Android.' },
          ru: { idle: 'Выберите запрос.', ver: '<code>x0 = 0x84000000; smc #0</code> → EL3 отвечает в <code>x0</code>: <b class="h">0x00010000</b>, старшая 1, младшая 0: PSCI 1.0.', reset: '<code>x0 = 0x84000009; smc #0</code> → не возвращается: телефон перезагружается, и загрузчик запускает Android.' },
        });
        let loop = null;
        const go = kind => {
          st.kind = kind; st.done = false;
          if (loop) loop.stop();
          if (api.print || matchMedia('(prefers-reduced-motion: reduce)').matches) { st.t = 1; st.done = true; f.redraw(); out.innerHTML = MSG[kind]; return; }
          st.t = 0; out.innerHTML = '…';
          loop = api.loop(dt => { st.t += dt / 1.6; if (st.t >= 1) { st.t = 1; st.done = true; out.innerHTML = MSG[kind]; f.redraw(); return false; } f.redraw(); });
        };
        let shownHover = -2;
        const f = api.fig(el, (g, W, H, f) => {
          const lh = (H - 20) / 4, x0 = 8, lw = W - 16;
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const p = f.ptr;
          let hov = -1;
          LV.forEach((l, i) => { if (api.inRect(p, x0, 10 + i * lh, lw, lh)) hov = i; });
          LV.forEach((l, i) => {
            const y = 10 + i * lh;
            const k = f.anim('l' + i, hov === i ? 1 : 0);
            g.fillStyle = api.mix(api.alpha(l.ours ? acc : mute, l.ours ? 0.16 : 0.06 + i * 0.03), api.alpha(hotc, 0.14), k);
            g.fillRect(x0, y + 2, lw, lh - 4);
            api.mono(g, l.n, x0 + 12, y + lh / 2, l.ours ? acc : ink, 'left', 15, 700, false);
            api.text(g, api.L(l.who), x0 + 62, y + lh / 2, ink, 'left', W < 560 ? 11.5 : 13, 500, false);
          });
          const cx = x0 + lw - (W < 560 ? 30 : 60);
          const yOf = i => 10 + i * lh + lh / 2;
          if (st.kind && st.t >= 0) {
            const down = Math.min(1, st.t / (st.kind === 'ver' ? 0.5 : 0.8));
            api.arrow(g, [cx, yOf(1)], [cx, yOf(1) + (yOf(3) - yOf(1)) * down], hotc, 2);
            if (st.kind === 'ver' && st.t > 0.5) {
              const up = Math.min(1, (st.t - 0.5) / 0.5);
              api.arrow(g, [cx - 18, yOf(3)], [cx - 18, yOf(3) - (yOf(3) - yOf(1)) * up], acc, 2, [5, 4]);
              if (st.done) api.mono(g, '0x00010000', cx - 26, yOf(2), acc, 'right', 12, 600);
            }
            if (st.kind === 'reset' && st.done) api.text(g, api.L({ en: 'restart', ru: 'перезагрузка' }), cx - 10, yOf(3) - 14, hotc, 'right', 12.5, 600);
          }
          if (hov !== shownHover && !st.kind) { shownHover = hov; out.innerHTML = hov >= 0 ? `<b class="h">${LV[hov].n}</b> · ${api.esc(api.L(LV[hov].who))}` : MSG.idle; }
        }, { height: 240 });
        const c = api.controls(el);
        c.button({ label: 'PSCI_VERSION', primary: true, onClick: () => go('ver') });
        c.button({ label: 'SYSTEM_RESET', onClick: () => go('reset') });
        out.innerHTML = MSG.idle;
      },
    },
    { type: 'text', html: {
      en: '<p>The kernel runs at EL1. Restarting the whole phone belongs to the firmware at EL3, the secure monitor. The kernel asks with one instruction, <code>smc #0</code>, with the function number in <code>x0</code>: <b>0x84000009</b> is PSCI <code>SYSTEM_RESET</code>, <code>0x84000000</code> is <code>PSCI_VERSION</code>. The phone answers the version call with <code>0x00010000</code>, version 1.0.</p>',
      ru: '<p>Ядро работает на EL1, а перезагрузкой всего телефона занимается прошивка на EL3, монитор безопасности. Запрос к ней — это одна инструкция, <code>smc #0</code>, а номер функции кладётся в <code>x0</code>: <b>0x84000009</b> — это PSCI <code>SYSTEM_RESET</code>, <code>0x84000000</code> — <code>PSCI_VERSION</code>. На запрос версии телефон отвечает <code>0x00010000</code>, то есть версия 1.0.</p>',
    } },
    { type: 'details', kind: 'phone', title: { en: 'Does your phone speak PSCI, and through which instruction', ru: 'Понимает ли ваш телефон PSCI и через какую инструкцию' }, blocks: [
      { type: 'code', lang: 'console', code: "$ su -c 'cat /sys/firmware/devicetree/base/psci/compatible; echo'\narm,psci-1.0\n$ su -c 'cat /sys/firmware/devicetree/base/psci/method; echo'\nsmc" },
      { type: 'text', html: {
        en: '<p><code>method</code> names the instruction: <code>smc</code> goes to the firmware at EL3, <code>hvc</code> to a hypervisor at EL2. The function numbers come from Arm\'s PSCI specification (DEN0022).</p>',
        ru: '<p>В <code>method</code> записана инструкция: <code>smc</code> уходит к прошивке на EL3, <code>hvc</code> — к гипервизору на EL2. Номера функций взяты из спецификации PSCI от Arm (DEN0022).</p>',
      } },
    ] },
    { type: 'details', kind: 'code', title: { en: 'One instruction of inline assembly', ru: 'Одна инструкция встроенного ассемблера' }, blocks: [
      { type: 'code', from: 'ch01:crates/arch/aarch64/src/psci.rs', lines: '9-43', notes: {
        '10': { en: '“Which PSCI version do you speak?”', ru: '«На какой версии PSCI ты говоришь?»' },
        '13': { en: '“Restart the whole system.”', ru: '«Перезагрузи всю систему.»' },
        '16-18': { en: 'Major version in the upper 16 bits, minor in the lower. The phone answers <code>0x00010000</code>: 1.0.', ru: 'Старшая версия в верхних 16 битах, младшая в нижних. Телефон отвечает <code>0x00010000</code>: 1.0.' },
        '21-24': { en: '<code>-&gt; !</code>: this function never returns. If the firmware ignored the request, the CPU stops instead of running on.', ru: '<code>-&gt; !</code>: функция никогда не возвращается. Если прошивка проигнорирует запрос, процессор останавливается, а не едет дальше.' },
        '27-28': { en: 'The function number goes in <code>x0</code>.', ru: 'Номер функции кладётся в <code>x0</code>.' },
        '30-35': { en: '<code>asm!</code> puts one instruction into Rust code. <code>inout("x0") x0</code>: the value goes in through <code>x0</code>, and the firmware\'s answer comes back in the same register. <code>out("x1") _</code> and the rest: the firmware may change <code>x1</code>–<code>x3</code>, so the compiler keeps nothing there.', ru: '<code>asm!</code> вставляет одну инструкцию в код на Rust. <code>inout("x0") x0</code>: значение уходит через <code>x0</code>, и ответ прошивки возвращается в том же регистре. <code>out("x1") _</code> и остальные: прошивка может испортить <code>x1</code>–<code>x3</code>, поэтому компилятор ничего там не держит.' },
        '40-43': { en: 'A version for non-arm64 targets that never runs; it lets the crate compile on the computer, where <code>cargo xtask check</code> lints and tests the whole workspace.', ru: 'Вариант не для arm64, который никогда не выполняется; благодаря ему крейт компилируется на компьютере, где <code>cargo xtask check</code> проверяет и тестирует весь workspace.' },
      } },
    ] },
    { type: 'details', kind: 'more', title: { en: 'What the bits of <code>0x84000009</code> mean', ru: 'Что значат биты <code>0x84000009</code>' }, blocks: [
      { type: 'table', head: [{ en: 'Bits', ru: 'Биты' }, { en: 'In 0x84000009', ru: 'В 0x84000009' }, { en: 'Meaning', ru: 'Смысл' }], rows: [
        ['31', '1', { en: 'a “fast call”: runs to completion without being interrupted', ru: '«быстрый вызов»: выполняется до конца без прерываний' }],
        ['30', '0', { en: 'the 32-bit calling convention (arguments are 32-bit values)', ru: '32-битное соглашение о вызовах (аргументы — 32-битные значения)' }],
        ['29–24', '4', { en: 'who owns the function: 4 = “standard secure service”, where PSCI lives', ru: 'чья это функция: 4 — «стандартная защищённая служба», где живёт PSCI' }],
        ['15–0', '9', { en: 'the function within PSCI: 0 = version, 9 = system reset', ru: 'функция внутри PSCI: 0 — версия, 9 — перезагрузка системы' }],
      ], caption: { en: 'Arm\'s SMC Calling Convention packs these fields into the number, so <code>0x84000000</code> and <code>0x84000009</code> are functions 0 and 9 of the same service.', ru: 'Соглашение Arm SMC Calling Convention упаковывает эти поля в число, поэтому <code>0x84000000</code> и <code>0x84000009</code> — функции 0 и 9 одной службы.' } },
    ] },

    { type: 'h', id: 'counter', text: { en: 'The kernel waits 3 seconds on a 19.2 MHz counter', ru: 'Ядро ждёт 3 секунды по счётчику на 19,2 МГц' } },
    { type: 'text', html: {
      en: '<p>Before the restart the kernel waits 3 seconds, so there is time to look at the screen. Waiting needs a clock. A loop that counts to a large number will not do: its speed depends on the CPU\'s frequency, which the phone changes to save power. Every arm64 CPU has a generic timer instead, a counter that ticks at a fixed rate from power-on, whatever the CPU is doing. <code>CNTFRQ_EL0</code> holds the ticks per second, <b>19 200 000</b> on this phone, and <code>CNTPCT_EL0</code> the current count. 3 seconds are <b>57 600 000</b> ticks; the kernel reads the counter in a loop until they have passed.</p>',
      ru: '<p>Перед перезагрузкой ядро ждёт 3 секунды, чтобы экран можно было успеть рассмотреть. Для ожидания нужны часы. Цикл, который считает до большого числа, на эту роль не годится: его скорость зависит от частоты процессора, а телефон меняет её ради экономии энергии. Но в каждом процессоре arm64 есть generic timer, счётчик, который тикает с постоянной частотой с момента включения, чем бы процессор ни был занят. В <code>CNTFRQ_EL0</code> записано число тактов в секунду, на этом телефоне <b>19 200 000</b>, а в <code>CNTPCT_EL0</code> — текущее значение счётчика. 3 секунды — это <b>57 600 000</b> тактов; ядро читает счётчик в цикле, пока они не пройдут.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: '<code>delay_ms</code>', ru: '<code>delay_ms</code>' }, blocks: [
      { type: 'code', from: 'ch01:crates/arch/aarch64/src/counter.rs', lines: '16-37', notes: {
        '17-23': { en: 'Turn milliseconds into ticks, note the start, and watch the counter until that many ticks have passed. <code>wrapping_sub</code> keeps the subtraction right even if the counter rolls over.', ru: 'Перевести миллисекунды в такты, запомнить начало и смотреть на счётчик, пока не пройдёт столько тактов. <code>wrapping_sub</code> сохраняет вычитание верным, даже если счётчик переполнится.' },
        '32-37': { en: '<code>mrs</code> reads a system register into a general one (<code>out(reg) v</code>). <code>isb</code> before the read stops the CPU from reading the counter ahead of the instructions before it.', ru: '<code>mrs</code> читает системный регистр в обычный (<code>out(reg) v</code>). <code>isb</code> перед чтением не даёт процессору прочитать счётчик раньше предыдущих инструкций.' },
      } },
    ] },

    { type: 'h', id: 'run', text: { en: 'What <code>cargo xtask run</code> does', ru: 'Что делает <code>cargo xtask run</code>' } },
    {
      type: 'widget',
      title: { en: 'One run of cargo xtask run', ru: 'Один запуск cargo xtask run' },
      caption: { en: 'What the computer does (top) while the phone goes through its states (bottom). Step through it; widths are not to scale. The band at the bottom is the log in RAM at <code>0xAC17E000</code>.', ru: 'Что делает компьютер (сверху), пока телефон проходит свои состояния (снизу). Пройдите по шагам; ширины не в масштабе. Полоса внизу — журнал в RAM по адресу <code>0xAC17E000</code>.' },
      setup(el, api) {
        const S = api.L({
          en: [
            ['build', 'Android', 'Build <code>boot.img</code> (16 KB). The phone still runs Android; the ramoops console holds its log.'],
            ['adb reboot bootloader', 'fastboot', 'The phone reboots into fastboot mode and waits for an image. (Skipped if it is already there.)'],
            ['fastboot boot', 'warning', '<code>fastboot boot</code> sends the image. ABL shows its unlocked-bootloader warning for about 10 s.'],
            ['wait', 'kernel', 'The kernel logs into <code>0xAC17E000</code>, paints the blue screen, waits 3 s.'],
            ['wait', 'reset', '<code>psci::system_reset()</code>: the firmware restarts the phone. The log stays in RAM.'],
            ['adb … cat (fails)', 'Android boots', 'Linux finds a valid DBGC header and saves the log. The computer asks every 2 s; the command fails until Android is up.'],
            ['print + save', 'Android up', '<code>cat</code> succeeds: the computer prints the log and saves it to <code>target/os/last-log.txt</code>.'],
          ],
          ru: [
            ['сборка', 'Android', 'Собираем <code>boot.img</code> (16 КБ). На телефоне ещё Android; консоль ramoops хранит его журнал.'],
            ['adb reboot bootloader', 'fastboot', 'Телефон перезагружается в режим fastboot и ждёт образ. (Шаг пропускается, если он уже там.)'],
            ['fastboot boot', 'предупреждение', '<code>fastboot boot</code> отправляет образ. ABL около 10 с показывает предупреждение о разблокированном загрузчике.'],
            ['ждём', 'ядро', 'Ядро пишет журнал в <code>0xAC17E000</code>, рисует синий экран, ждёт 3 с.'],
            ['ждём', 'перезагрузка', '<code>psci::system_reset()</code>: прошивка перезагружает телефон. Журнал остаётся в RAM.'],
            ['adb … cat (не выходит)', 'Android грузится', 'Linux находит правильный заголовок DBGC и сохраняет журнал. Компьютер спрашивает каждые 2 с; команда не срабатывает, пока Android не поднимется.'],
            ['печать + сохранение', 'Android готов', '<code>cat</code> срабатывает: компьютер печатает журнал и сохраняет его в <code>target/os/last-log.txt</code>.'],
          ],
        });
        let k = 0;
        const out = api.readout(el);
        const say = () => { out.innerHTML = `<b class="h">${api.L({ en: 'Step', ru: 'Шаг' })} ${k + 1} / ${S.length}</b> · ${S[k][2]}`; };
        const f = api.fig(el, (g, W, H, f) => {
          const n = S.length, x0 = 82, cw = (W - x0 - 6) / n;
          const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const lanes = [[api.L({ en: 'Computer', ru: 'Компьютер' }), 14], [api.L({ en: 'Phone', ru: 'Телефон' }), 84]];
          const p = f.at;
          let hov = -1;
          for (let i = 0; i < n; i++) if (api.inRect(p, x0 + i * cw, 10, cw, 140)) hov = i;
          lanes.forEach(([name, y], li) => {
            api.text(g, name, 4, y + 24, mute, 'left', 12, 600);
            for (let i = 0; i < n; i++) {
              const on = i === k, kk = f.anim(`s${li}-${i}`, on ? 1 : hov === i ? 0.4 : 0);
              const x = x0 + i * cw;
              g.fillStyle = api.mix(api.alpha(li ? acc : mute, li ? 0.14 : 0.1), api.alpha(hotc, 0.3), kk);
              g.fillRect(x + 2, y + 2 - 2 * kk, cw - 4, 44);
              const label = S[i][li];
              const fits = api.measure(g, label, 11, 500) < cw - 8;
              if (fits) api.text(g, label, x + cw / 2, y + 24 - 2 * kk, on ? ink : mute, 'center', 11, on ? 600 : 500, false);
              else api.mono(g, String(i + 1), x + cw / 2, y + 24 - 2 * kk, on ? ink : mute, 'center', 11, 600, false);
            }
          });
          const nx = x0 + 3 * cw + 2, ny = 142;
          g.fillStyle = api.alpha(acc, 0.5); g.fillRect(nx, ny, W - 6 - nx, 6);
          api.text(g, api.L({ en: 'the log in RAM', ru: 'журнал в RAM' }), nx, ny + 18, acc, 'left', 11.5, 600);
          api.arrow(g, [x0 + k * cw + cw / 2, 66], [x0 + k * cw + cw / 2, 84], hotc, 1.5);
        }, { height: 175, onTap: x => { const n = S.length, cw = (f.W - 72) / n, i = Math.floor((x - 66) / cw); if (i >= 0 && i < n) { k = i; say(); } } });
        const c = api.controls(el);
        c.button({ label: { en: '← Back', ru: '← Назад' }, onClick: () => { if (k > 0) { k--; say(); f.redraw(); } } });
        c.button({ label: { en: 'Next →', ru: 'Дальше →' }, primary: true, onClick: () => { if (k < S.length - 1) { k++; say(); f.redraw(); } } });
        say();
      },
    },
    { type: 'text', html: {
      en: '<p>The part that runs on the computer is in <code>xtask/src/phone.rs</code>. If Android is up, it runs <code>adb reboot bootloader</code>; then <code>fastboot boot</code>; then every 2 seconds, for up to 4 minutes, it tries <code>adb shell su -c cat /sys/fs/pstore/console-ramoops-0</code>. The command fails while the phone is in the kernel or still booting; the first time it succeeds, its output is the log. A copy goes to <code>target/os/last-log.txt</code>.</p>',
      ru: '<p>Часть, которая работает на компьютере, лежит в <code>xtask/src/phone.rs</code>. Если на телефоне запущен Android, она выполняет <code>adb reboot bootloader</code>, затем <code>fastboot boot</code>, а после этого каждые 2 секунды, но не дольше 4 минут, пробует команду <code>adb shell su -c cat /sys/fs/pstore/console-ramoops-0</code>. Пока на телефоне работает ядро или ещё грузится Android, команда завершается ошибкой. При первом успешном выполнении команда вернёт журнал. Копия сохраняется в <code>target/os/last-log.txt</code>.</p>',
    } },
    { type: 'details', kind: 'code', title: { en: '<code>run_on_phone</code> and the adb side', ru: '<code>run_on_phone</code> и работа с adb' }, blocks: [
      { type: 'code', from: 'ch01:xtask/src/main.rs', lines: '111-125' },
      { type: 'code', from: 'ch01:xtask/src/phone.rs', lines: '46-73', notes: {
        '47-50': { en: 'Already in fastboot? Skip this step.', ru: 'Уже в fastboot? Этот шаг можно пропустить.' },
        '51-56': { en: 'Otherwise Android must be up on USB; ask it to reboot into the bootloader.', ru: 'Иначе по USB должен быть доступен Android; попросить его перезагрузиться в загрузчик.' },
        '68-73': { en: '“Android is up” and “the log is readable” are one test: <code>wait_until</code> repeats the command every 2 seconds, for up to 240, and returns its output the first time it succeeds.', ru: '«Android поднялся» и «журнал можно прочитать» — одна проверка: <code>wait_until</code> повторяет команду каждые 2 секунды, до 240, и возвращает её вывод при первом успехе.' },
      } },
    ] },

    { type: 'h', id: 'result', text: { en: 'The log shows the values from chapter 0’s squares, plus two new numbers', ru: 'В журнале — значения из квадратиков главы 0 и ещё два числа' } },
    { type: 'code', lang: 'console', title: { en: 'The first run of cargo xtask run', ru: 'Первый запуск cargo xtask run' }, code: FIRST_RUN },
    { type: 'table', head: [{ en: 'Line', ru: 'Строка' }, { en: 'Value', ru: 'Значение' }, { en: 'What it says', ru: 'Что говорит' }], rows: [
      [{ en: 'exception level … watchdog', ru: 'exception level … watchdog' }, '<code>EL1</code>, <code>0x83200000</code>, <code>0x80000001</code>, 0, 0, 0, <code>0x0</code>', { en: 'The same as the squares of <a href="?ch=ch0#s-ch0-answer">chapter 0</a>.', ru: 'То же, что показывали квадратики в <a href="?ch=ch0#s-ch0-answer">главе 0</a>.' }],
      ['<code>counter</code>', '19 200 000 Hz', { en: 'The CPU counter runs at 19.2 MHz; the 3-second wait used this number.', ru: 'Счётчик процессора тикает на 19,2 МГц; по этому числу отсчитывались 3 секунды.' }],
      ['<code>PSCI version</code>', '1.0', { en: 'The firmware answers <code>smc</code> with the version the device tree names.', ru: 'На <code>smc</code> прошивка отвечает той же версией, что записана в дереве устройств.' }],
      ['<code>bye</code>', '', { en: 'The last line before <code>SYSTEM_RESET</code>.', ru: 'Последняя строка перед <code>SYSTEM_RESET</code>.' }],
    ] },
    { type: 'text', html: {
      en: '<p>This is the first run; everything worked at once. The kernel image grew from 5 568 to <b>14 545</b> bytes, most of it Rust\'s formatting code, and the boot image from 12 to 16 KB.</p>',
      ru: '<p>Это первый запуск, и всё заработало сразу. Образ ядра вырос с 5 568 до <b>14 545</b> байт, в основном за счёт кода форматирования Rust, а boot image — с 12 до 16 КБ.</p>',
    } },

    { type: 'h', id: 'crates', text: { en: 'Two new crates: ramoops and aarch64', ru: 'Два новых крейта: ramoops и aarch64' } },
    {
      type: 'widget',
      title: { en: 'The workspace', ru: 'Workspace' },
      caption: { en: 'New crates have dashed blue outlines. <code>ramoops</code> and <code>aarch64</code> depend on nothing. 25 unit tests, all on the computer.', ru: 'Новые крейты обведены синим пунктиром. <code>ramoops</code> и <code>aarch64</code> ни от чего не зависят. 25 юнит-тестов, все на компьютере.' },
      setup(el, api) {
        const nodes = [
          { k: 'kernel', name: 'kernel', x: 0.42, y: 0 }, { k: 'xtask', name: 'xtask', x: 0.92, y: 0, mac: true },
          { k: 'gfx', name: 'gfx', x: 0.04, y: 0.5 }, { k: 'mdss', name: 'mdss', x: 0.19, y: 0.5 }, { k: 'simplefb', name: 'simplefb', x: 0.37, y: 0.5 }, { k: 'cheeseburger', name: 'cheeseburger', x: 0.62, y: 0.5 }, { k: 'aarch64', name: 'aarch64', x: 0.88, y: 0.5, isNew: true },
          { k: 'hal', name: 'hal', x: 0.14, y: 1 }, { k: 'ramoops', name: 'ramoops', x: 0.62, y: 1, isNew: true },
        ];
        const edges = [['kernel', 'gfx'], ['kernel', 'mdss'], ['kernel', 'simplefb'], ['kernel', 'cheeseburger'], ['kernel', 'aarch64'], ['kernel', 'hal'], ['kernel', 'ramoops'], ['gfx', 'hal'], ['simplefb', 'hal'], ['mdss', 'hal'], ['cheeseburger', 'simplefb', true], ['cheeseburger', 'ramoops', true], ['xtask', 'cheeseburger']];
        const I = {
          kernel: { en: '<b class="h">kernel</b> · <code>boot.S</code>, <code>kmain</code>, <code>restart</code>. New: <code>log.rs</code> (<code>kprintln!</code>), <code>facts.rs</code>. Panic and exception handlers now log and restart.', ru: '<b class="h">kernel</b> · <code>boot.S</code>, <code>kmain</code>, <code>restart</code>. Новое: <code>log.rs</code> (<code>kprintln!</code>), <code>facts.rs</code>. Обработчики паники и исключений теперь пишут в журнал и перезагружают.' },
          xtask: { en: '<b class="h">xtask</b> · gained <code>phone.rs</code>: all talk with adb and fastboot in one place, and the <code>run</code> command. 9 tests.', ru: '<b class="h">xtask</b> · получил <code>phone.rs</code>: всё общение с adb и fastboot в одном месте, и команду <code>run</code>. 9 тестов.' },
          gfx: { en: '<b class="h">gfx</b> · unchanged. 5 tests.', ru: '<b class="h">gfx</b> · без изменений. 5 тестов.' },
          mdss: { en: '<b class="h">drivers/mdss</b> · unchanged. 2 tests.', ru: '<b class="h">drivers/mdss</b> · без изменений. 2 теста.' },
          simplefb: { en: '<b class="h">drivers/simplefb</b> · unchanged. 4 tests.', ru: '<b class="h">drivers/simplefb</b> · без изменений. 4 теста.' },
          cheeseburger: { en: '<b class="h">board/cheeseburger</b> · gained one constant, <code>RAMOOPS</code>, with the six numbers from the phone. Drivers still contain no addresses.', ru: '<b class="h">board/cheeseburger</b> · получил одну константу, <code>RAMOOPS</code>, с шестью числами с телефона. В драйверах по-прежнему нет адресов.' },
          aarch64: { en: '<b class="h">arch/aarch64</b> · new: code that needs an arm64 instruction Rust has no name for (<code>smc</code>, <code>mrs cntpct_el0</code>, <code>wfe</code>). <code>halt()</code> moved here. All hardware: 0 tests.', ru: '<b class="h">arch/aarch64</b> · новый: код, которому нужна инструкция arm64, для которой в Rust нет имени (<code>smc</code>, <code>mrs cntpct_el0</code>, <code>wfe</code>). Сюда переехал <code>halt()</code>. Всё — железо: 0 тестов.' },
          hal: { en: '<b class="h">hal</b> · <code>trait Framebuffer</code>, <code>Rgb</code>, <code>Reg32</code>. Depends on nothing.', ru: '<b class="h">hal</b> · <code>trait Framebuffer</code>, <code>Rgb</code>, <code>Reg32</code>. Ни от чего не зависит.' },
          ramoops: { en: '<b class="h">drivers/ramoops</b> · new: the ring and the header behind the <code>Memory</code> trait. It does not know where the area is (the board says) or who calls it (the kernel). 5 tests.', ru: '<b class="h">drivers/ramoops</b> · новый: кольцо и заголовок за трейтом <code>Memory</code>. Он не знает, где область (это говорит плата), и кто его вызывает (ядро). 5 тестов.' },
        };
        Course.kit.crateMap(el, api, nodes, edges, k => api.L(I[k]));
      },
    },

    { type: 'h', id: 'limits', text: { en: 'The log arrives after the restart; the computer cannot reply', ru: 'Журнал приходит после перезагрузки; ответить на него нельзя' } },
    { type: 'text', html: {
      en: '<p>The log can be read only after the restart, once Android has booted, and only until the next restart: after it <code>console-ramoops-0</code> holds the log of that Android. So <code>cargo xtask run</code> reads it at once and keeps a copy. The computer cannot answer the kernel. The zone holds 256 KB of text; older text is overwritten.</p>',
      ru: '<p>Прочитать журнал можно только после перезагрузки, когда загрузится Android, и только до следующей перезагрузки: после неё в <code>console-ramoops-0</code> будет лежать журнал уже этого Android. Поэтому <code>cargo xtask run</code> читает его сразу и сохраняет копию. Ответить ядру компьютер не может. В зону помещается 256 КБ текста, старый текст затирается новым.</p>',
    } },

    { type: 'h', id: 'running', text: { en: 'Running it', ru: 'Как запустить' } },
    { type: 'text', html: {
      en: '<p>Everything from <a href="?ch=ch0#s-ch0-run">chapter 0</a>, plus a rooted Android on the phone with root granted to the adb shell: the pstore files are readable only by root. At the git tag <code>ch01</code>, with the phone on USB, in Android or in fastboot mode:</p>',
      ru: '<p>Нужно всё то же, что в <a href="?ch=ch0#s-ch0-run">главе 0</a>, и ещё рутованный Android на телефоне, причём root должен быть выдан шеллу adb: файлы pstore может читать только root. Команды для git-тега <code>ch01</code>; телефон подключён по USB и находится в Android или в режиме fastboot:</p>',
    } },
    { type: 'code', lang: 'sh', code: '$ cargo xtask check\n$ cargo xtask run', notes: {
      '1': { en: 'Formatting, clippy for the computer and for the phone, 25 unit tests (5 of them in ramoops).', ru: 'Форматирование, clippy для компьютера и для телефона, 25 юнит-тестов (5 из них в ramoops).' },
      '2': { en: 'Builds, reboots into fastboot if needed, boots the kernel, waits for Android (up to 4 minutes) and prints the log.', ru: 'Собирает, при необходимости перезагружает в fastboot, запускает ядро, ждёт Android (до 4 минут) и печатает журнал.' },
    } },
    { type: 'details', kind: 'more', title: { en: 'If the output looks different', ru: 'Если вывод выглядит иначе' }, blocks: [
      { type: 'table', head: [{ en: 'What you see', ru: 'Что видно' }, { en: 'What it means', ru: 'Что это значит' }], rows: [
        [{ en: 'A log ending in <code>bye</code>', ru: 'Журнал, который кончается на <code>bye</code>' }, { en: 'It worked. The values should match the run at the top.', ru: 'Сработало. Значения должны совпасть с запуском в начале главы.' }],
        [{ en: '<code>PANIC: …</code> or <code>EXCEPTION …</code>, then <code>restarting in 3000 ms</code> and <code>bye</code>', ru: '<code>PANIC: …</code> или <code>EXCEPTION …</code>, потом <code>restarting in 3000 ms</code> и <code>bye</code>' }, { en: 'The kernel crashed, logged why and restarted. The screen was purple or red for 3 seconds.', ru: 'Ядро упало, записало причину и перезагрузилось. Экран 3 секунды был фиолетовым или красным.' }],
        ['<code>the phone is neither in fastboot nor in Android on USB</code>', { en: 'Plug the phone in, or unlock its screen so adb can see it.', ru: 'Подключите телефон или разблокируйте его экран, чтобы adb его увидел.' }],
        ['<code>timed out after 240s waiting for Android with root</code>', { en: 'The kernel hung without restarting (hold power about 10 s, then read the file by hand), or Linux rejected the header and wiped the zone (check the address and the signature), or adb has no root.', ru: 'Ядро зависло без перезагрузки (держите питание около 10 с, потом прочитайте файл вручную), или Linux отверг заголовок и стёр зону (проверьте адрес и сигнатуру), или у adb нет root.' }],
        [{ en: 'Android\'s text instead of the kernel\'s', ru: 'Текст Android вместо текста ядра' }, { en: 'The kernel did not run this time; the file holds the previous Android\'s console.', ru: 'Ядро в этот раз не запускалось; в файле консоль предыдущего Android.' }],
      ] },
    ] },
    { type: 'text', html: {
      en: '<p>The phone\'s own screen still shows only squares.</p>',
      ru: '<p>На экране самого телефона по-прежнему только квадратики.</p>',
    } },
  ],
});
}
