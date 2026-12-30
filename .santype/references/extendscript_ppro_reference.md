# Adobe Premiere Pro ExtendScript Reference for SANTYPE

**Authority Sources:**
- Adobe Premiere Pro Scripting Guide: https://ppro-scripting.docsforadobe.dev/
- CEP Samples for Premiere Pro: https://github.com/Adobe-CEP/Samples/tree/master/PProPanel

---

## 1. Dual-Host Architecture (AE + PPro)

SANTYPE targets both After Effects (`AEFT`) and Premiere Pro (`PPRO`) from a single codebase.

### 1.1 Environment Detection
Inside `host/host.jsx`, host application detection must precede all API execution:
```javascript
var isAE = (app.name.indexOf("After Effects") !== -1);
var isPPro = (app.name.indexOf("Premiere") !== -1);
```

### 1.2 Object Model Discrepancies
| Feature | After Effects (`AEFT`) | Premiere Pro (`PPRO`) |
| :--- | :--- | :--- |
| Active Document | `app.project.activeItem` (`CompItem`) | `app.project.activeSequence` (`Sequence`) |
| Layer Hierarchy | `comp.layers` (1-indexed) | `sequence.videoTracks[i].clips[j]` |
| Time Representation | Float seconds (`layer.inPoint = 2.5`) | `Time` object (`clip.start.seconds = 2.5`) |
| Text Rendering | Native `TextLayer` & Text Animators | Essential Graphics (`TrackItem` Mogrt) or Subtitle Tracks |
| Subtitle Generation | `comp.layers.addText()` per cue | Native Premiere Pro `.srt` project import |

### 1.3 Premiere Pro Subtitle Workflow
1. SANTYPE generates an RFC-compliant `.srt` file via `animcore.js`.
2. ExtendScript calls `app.project.importFiles([srtPath], true, app.project.rootItem, false)`.
3. The imported subtitle clip is positioned onto the targeted caption track.
