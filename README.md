<h1 align="center">Lanyard OBS Widget</h1>

<p align="center">
  OBS Studio overlay widget to display real-time Discord activities using the Lanyard API.
</p>

## Preview

<table>
  <tr>
    <th align="center">Elapsed Time</th>
    <th align="center">Progress Bar</th>
  </tr>
  <tr>
    <td align="center"><img src="assets/vscode-preview.png" alt="Elapsed Time" width="260" /></td>
    <td align="center"><img src="assets/spotify-preview.png" alt="Progress Bar" width="260" /></td>
  </tr>
</table>

## How to Use

You can set up and customize the widget online:

1. Open the [Configuration Dashboard](https://lanyard-obs-widget.vercel.app/).
2. Enter your **Discord User ID** (make sure you have joined the [Lanyard Discord Server](https://discord.gg/lanyard)).
3. Customize the appearance (opacity, borders, filters) and click **Copy Link**.
4. In OBS Studio, add a new **Browser** source.
5. Paste the link into the URL field and set the dimensions (e.g., Width: `540`, Height: `180`).


## URL Parameters

| Parameter | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| **`id`** | Required | Your Discord User ID to track your activity. | `?id=786163564205047839` |
| **`bgOpacity`** | Optional | Background opacity level (range `0` to `100`). | `&bgOpacity=80` |
| **`shadow`** | Optional | Widget shadow (`false` to disable). | `&shadow=false` |
| **`border`** | Optional | Widget border (`false` to disable). | `&border=false` |
| **`whitelist`** | Optional | Only display specific types of activities (comma-separated). | `&whitelist=vscode,spotify` |
| **`blacklist`** | Optional | Hide specific activities from the widget (comma-separated). | `&blacklist=spotify` |

## Example Link

```text
https://lanyard-obs-widget.vercel.app/?id=786163564205047839&bgOpacity=85&whitelist=spotify&shadow=false
```

## Credits

- [Lanyard](https://github.com/phineas/lanyard) for fetching live Discord activity.
- [dstn.to](https://gist.github.com/dustinrouillard/04be36180ed80db144a4857408478854) for the Application Icon fallback.
