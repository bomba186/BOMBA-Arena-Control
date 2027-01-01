# BOMBA Arena Control

A tablet-friendly controller for Resolume Arena. Inspect a clip without starting it, launch a cue, and adjust layer levels and transition times from a browser. The interface is in Russian.

## [Скачать для Windows x64 · ZIP, 75 МБ](https://github.com/bomba186/BOMBA-Arena-Control/releases/download/windows-v0.1.0-beta.1/BOMBA-Arena-Control-Live-Windows-x64.zip)

**Arena Control Live · 0.1.0 beta 1** — готовый установщик с входом по паролю, HTTPS и видео через NDI. Распакуйте ZIP и прочитайте `README-RU.txt` перед запуском `Arena-Control-Live-Password-Setup.exe`.

> [!WARNING]
> Установщик меняет адрес веб-сервера Arena на `127.0.0.1`. Другие пульты с прямым сетевым подключением к Arena потеряют доступ. Установщик не подписан. Сначала проверьте его на тестовой системе вне показа.

[Download Windows x64 beta](https://github.com/bomba186/BOMBA-Arena-Control/releases/download/windows-v0.1.0-beta.1/BOMBA-Arena-Control-Live-Windows-x64.zip) · [Release notes, setup and SHA-256](https://github.com/bomba186/BOMBA-Arena-Control/releases/tag/windows-v0.1.0-beta.1)

The Windows installer includes a separate password-protected panel. It changes Arena's web server to loopback only, disconnecting direct LAN clients. The installer is unsigned and has not been tested end to end on Windows. The source archives below the ZIP on GitHub are for the standalone web client.

**Веб-версия без пароля** описана ниже. Для неё установка EXE не нужна. Не применяйте настройки прямого сетевого доступа из инструкции ниже к защищённой версии.

---

**Web client status** · Early web version. The offline demo runs in one HTML file. The live connection still needs testing with Arena and Safari on iPad. This independent project is unaffiliated with Resolume.

[Инструкция на русском](#первый-запуск) · [Resolume Webserver](https://resolume.com/support/en/restapi) · [REST API](https://resolume.com/docs/restapi/)

## Try the demo

Download [index.html](https://raw.githubusercontent.com/bomba186/BOMBA-Arena-Control/main/index.html) and open the saved file in a browser. No build, account or running copy of Arena is required. The demo generates its own images and starts offline.

1. Select the **Лес** thumbnail on the **Фон** layer. The inspector changes while **Северное сияние** stays on the demo output.
2. Press **▶** on **Лес** to switch the demo output. Press **■** on the layer to stop its clip.
3. Adjust **Переход** under the layer controls. The demo shows the value without simulating Arena's video transitions.

## Connect to Arena with the standalone web client

Use an isolated, trusted show network. This page does not authenticate operators. Keep the server off the public internet.

1. In Arena, open **Preferences → Webserver**. Note the root directory, network address and port.
2. Make a new `bomba` folder **inside** that root. Copy only `index.html` into that folder. Preserve the existing landing page.
3. Enable the web server. Open `http://<arena-host>:<port>/bomba/` on the tablet using the computer's LAN address. The default port is 8080.
4. Choose **Подключение**, check the server address (origin only, without `/bomba/`) and press **Подключить**. Wait for **Arena на связи**. Test on a rehearsal composition first.

To disconnect, choose **Демо**. To remove the controller, delete only the added folder and restore any server settings you changed.

## Первый запуск

Скачайте [архив проекта](https://github.com/bomba186/BOMBA-Arena-Control/archive/refs/heads/main.zip), распакуйте и откройте `index.html` в браузере на компьютере. Страница начнёт работу в деморежиме.

| Действие | Результат |
| --- | --- |
| Нажать на миниатюру | Открыть параметры и посмотреть выбранный клип без запуска |
| Нажать ▶ на клипе или в заголовке колонки | Запустить клип или колонку |
| Нажать B, S или ■ | Включить обход слоя, соло или остановить клип на слое |
| Изменить «Переход» | Установить длительность, если Arena предоставляет параметр для записи |
| Нажать «Стоп-кадр» | Приостановить обновление картинки на пульте. Воспроизведение в Arena продолжится |

**Подключение с iPad для отдельной веб-версии без пароля**

1. На компьютере откройте в Arena **Preferences → Webserver**. Найдите **Root Directory**, создайте в этой папке подпапку `bomba` и скопируйте туда только `index.html`. Существующие файлы оставьте на месте.
2. Включите веб-сервер в изолированной сети. Убедитесь, что он доступен с планшета. Не открывайте порт в интернет. У пульта нет собственной авторизации.
3. В Safari откройте `http://<IP-компьютера>:8080/bomba/`. Если порт меняли, подставьте свой. Адрес `127.0.0.1` на планшете ведёт на сам планшет.
4. Нажмите **Подключение**, проверьте IP и порт без пути `/bomba/`, затем нажмите **Подключить**. Дождитесь статуса **Arena на связи**. Первый запуск проведите на тестовой композиции.
5. Нажмите **Демо**, чтобы отключиться. Для удаления уберите созданную папку `bomba` и верните прежние настройки сервера.

## What to check before a show

- The monitor uses periodic snapshots when available. The selected clip shows a thumbnail. Neither is a frame-accurate video feed.
- The controller reads the composition via REST and subscribes to parameter updates via WebSocket. A failed composition refresh blocks commands and clears queued writes. Confirm the live output in Arena after reconnecting.
- Check touch targets, scrolling, fader release and cancellation in both tablet orientations. Verify transition units, clip launch and stop, and monitor availability on your Arena version.
- The source tree contains the standalone web client. The Windows installer with the video bridge is a separate [release asset](https://github.com/bomba186/BOMBA-Arena-Control/releases/tag/windows-v0.1.0-beta.1).

## Automated checks

With Node.js 22 or later, run `node --test controller.test.mjs` from the repository directory. The tests run the controller with a mock DOM and simulated network. No commands go to Arena.

## License

The web client, documentation and tests in this repository are available under the [MIT License](LICENSE). Third-party software, including Resolume Arena, retains its own licensing terms.

Веб-пульт, документация и тесты в этом репозитории доступны по [лицензии MIT](LICENSE). На сторонние программы и компоненты действуют их собственные лицензии.
