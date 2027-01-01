"""Paints pictures with FLUX.2 klein 4B (weights Apache-2.0) on this computer's own ComfyUI.

  python scripts/paint/paint.py <jobs.json> [name,name,..]

A job: { out, prompt, seed, width, height, steps (4), images: [paths] }. With images the model repaints the first and looks at
the others. Pictures land in devlog/paint/out/ (local, never committed); scripts/paint/cut.py turns them into public/art/.
Pictures that are there already are left out: delete one to have it painted again.

The script starts a ComfyUI of its own without a window and stops only that one at the end. Where things are on this
computer is said by scripts/paint/local.json (git-ignored) or by the environment:
  comfy / COMFY_HOME   the folder with python_embeded/ and ComfyUI/ (models: flux-2-klein-4b, qwen_3_4b_fp4_flux2, flux2-vae)
  lock / CARD_LOCK     a lock file shared with other projects that paint on the same card (optional)
  PAINT_START_GB       free memory it asks for before it starts (5)
  PAINT_WEIGHTS        how the painting model lies on the card: default, or fp8_e4m3fn for half the memory
  COMFY                further switches for the server (default --highvram: both models stay on the card, which little
                       free memory needs)
It waits until the port has been silent for some seconds before it starts, so two projects never load the card at once.
"""
import atexit, ctypes, json, os, random, subprocess, sys, threading, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / 'devlog' / 'paint'
LOCAL = Path(__file__).with_name('local.json')
HERE = json.loads(LOCAL.read_text(encoding='utf8')) if LOCAL.exists() else {}
HOME = os.environ.get('COMFY_HOME') or HERE.get('comfy')
if not HOME:
    sys.exit('Where is ComfyUI? Set COMFY_HOME or write {"comfy": "..."} into scripts/paint/local.json')
HOME = Path(HOME)
LOCK = Path(os.environ.get('CARD_LOCK') or HERE.get('lock') or WORK / 'card.lock')
PORT = 8199
SERVER = f'http://127.0.0.1:{PORT}'


def ask(path, data=None):
    request = urllib.request.Request(SERVER + path, data=json.dumps(data).encode() if data else None, headers={'Content-Type': 'application/json'})
    return urllib.request.urlopen(request, timeout=60).read()


def busy():
    return any(f':{PORT} ' in line and 'LISTEN' in line for line in subprocess.run(['netstat', '-ano'], capture_output=True, text=True).stdout.splitlines())


def up():
    try:
        ask('/system_stats')
        return True
    except Exception:
        return False


def take_card():
    """True when the lock is ours. A lock whose owner is gone is cleared for the next try."""
    try:
        LOCK.parent.mkdir(parents=True, exist_ok=True)
        handle = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        os.write(handle, str(os.getpid()).encode())
        os.close(handle)
        return True
    except FileExistsError:
        try:
            owner = LOCK.read_text().strip()
            if time.time() - LOCK.stat().st_mtime > 5 and owner not in subprocess.run(['tasklist', '/FI', f'PID eq {owner}', '/NH'], capture_output=True, text=True).stdout:
                LOCK.unlink()
        except OSError:
            pass
        return False


def give_back():
    try:
        if LOCK.read_text().strip() == str(os.getpid()):
            LOCK.unlink()
    except OSError:
        pass


class Memory(ctypes.Structure):
    _fields_ = [('size', ctypes.c_ulong), ('load', ctypes.c_ulong)] + [(name, ctypes.c_ulonglong) for name in ('total', 'free', 'a', 'b', 'c', 'd', 'e')]


def free_gb():
    state = Memory()
    state.size = ctypes.sizeof(Memory)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(state))
    return state.free / 2 ** 30


def keep_room(server):
    """While a model is read, Windows keeps its file in memory twice; with little memory free the server dies of it.
    So, as long as the server lives: when less than 6 GB are free it is told to let go of what is only cached."""
    while server.poll() is None:
        if free_gb() < 6:
            ctypes.windll.psapi.EmptyWorkingSet(ctypes.c_void_p(int(server._handle)))
            time.sleep(5)
        time.sleep(1)


def graph(job):
    """The picture as ComfyUI sees it: nodes by name."""
    nodes = {
        'unet': ('UNETLoader', {'unet_name': 'flux-2-klein-4b.safetensors', 'weight_dtype': os.environ.get('PAINT_WEIGHTS', 'default')}),
        'clip': ('CLIPLoader', {'clip_name': 'qwen_3_4b_fp4_flux2.safetensors', 'type': 'flux2', 'device': 'default'}),
        'vae': ('VAELoader', {'vae_name': 'flux2-vae.safetensors'}),
        'pos': ('CLIPTextEncode', {'text': job['prompt'], 'clip': ['clip', 0]}),
        'neg': ('ConditioningZeroOut', {'conditioning': ['pos', 0]}),
        'noise': ('RandomNoise', {'noise_seed': job.get('seed', 1)}),
        'sampler': ('KSamplerSelect', {'sampler_name': 'euler'}),
        'sigmas': ('Flux2Scheduler', {'steps': job.get('steps', 4), 'width': job['width'], 'height': job['height']}),
        'latent': ('EmptyFlux2LatentImage', {'width': job['width'], 'height': job['height'], 'batch_size': 1}),
    }
    pos, neg = ['pos', 0], ['neg', 0]
    for n, file in enumerate(job.get('images', [])):
        from PIL import Image
        name = f'{n}-{Path(file).stem}.png'
        Image.open(ROOT / file).convert('RGB').save(WORK / 'comfy' / 'input' / name)
        nodes[f'img{n}'] = ('LoadImage', {'image': name})
        nodes[f'enc{n}'] = ('VAEEncode', {'pixels': [f'img{n}', 0], 'vae': ['vae', 0]})
        nodes[f'refp{n}'] = ('ReferenceLatent', {'conditioning': pos, 'latent': [f'enc{n}', 0]})
        nodes[f'refn{n}'] = ('ReferenceLatent', {'conditioning': neg, 'latent': [f'enc{n}', 0]})
        pos, neg = [f'refp{n}', 0], [f'refn{n}', 0]
    nodes['guide'] = ('CFGGuider', {'model': ['unet', 0], 'positive': pos, 'negative': neg, 'cfg': 1})
    nodes['run'] = ('SamplerCustomAdvanced', {'noise': ['noise', 0], 'guider': ['guide', 0], 'sampler': ['sampler', 0], 'sigmas': ['sigmas', 0], 'latent_image': ['latent', 0]})
    nodes['dec'] = ('VAEDecode', {'samples': ['run', 0], 'vae': ['vae', 0]})
    nodes['save'] = ('SaveImage', {'images': ['dec', 0], 'filename_prefix': 'k'})
    return {name: {'class_type': kind, 'inputs': inputs} for name, (kind, inputs) in nodes.items()}


def paint(job):
    began = time.time()
    run = json.loads(ask('/prompt', {'prompt': graph(job)}))['prompt_id']
    while True:
        history = json.loads(ask('/history/' + run))
        if run in history:
            break
        time.sleep(0.5)
    status = history[run]['status']
    if status['status_str'] != 'success':
        print('FAILED', job['out'], json.dumps(status)[-900:], flush=True)
        return
    picture = history[run]['outputs']['save']['images'][0]
    out = WORK / 'out' / job['out']
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(ask(f"/view?filename={picture['filename']}&subfolder={picture['subfolder']}&type={picture['type']}"))
    print(job['out'], round(time.time() - began, 1), 's', flush=True)


def main():
    jobs = json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
    if len(sys.argv) > 2:
        jobs = [job for job in jobs if Path(job['out']).stem in sys.argv[2].split(',')]
    jobs = [job for job in jobs if not (WORK / 'out' / job['out']).exists()]
    if not jobs:
        sys.exit('nothing to paint')
    for folder in ('input', 'output', 'temp', 'user'):
        (WORK / 'comfy' / folder).mkdir(parents=True, exist_ok=True)
    atexit.register(give_back)
    quiet, began = 0, time.time()
    while True:
        if time.time() - began > 1500:
            sys.exit('waited 25 minutes for the card, nothing started')
        if busy():
            quiet = 0
            time.sleep(10 + random.random() * 10)
        elif quiet < 3:
            quiet += 1
            time.sleep(2 + random.random() * 3)
        elif take_card():
            break
        else:
            time.sleep(8 + random.random() * 8)
    comfy = WORK / 'comfy'
    # The models are read through memory before they are on the card: with too little free the server dies while it reads.
    least = float(os.environ.get('PAINT_START_GB', 5))
    if free_gb() < least:
        sys.exit(f'{free_gb():.1f} GB of memory are free, {least:g} are needed to read the models: close something, or set PAINT_START_GB')
    def serve():
        server = subprocess.Popen(
            [str(HOME / 'python_embeded' / 'python.exe'), '-s', '-B', str(HOME / 'ComfyUI' / 'main.py'), '--listen', '127.0.0.1', '--port', str(PORT),
             '--disable-all-custom-nodes', '--disable-auto-launch', '--disable-pinned-memory', '--input-directory', str(comfy / 'input'), '--output-directory', str(comfy / 'output'),
             '--temp-directory', str(comfy / 'temp'), '--user-directory', str(comfy / 'user'), *os.environ.get('COMFY', '--highvram').split()],
            stdin=subprocess.DEVNULL, stdout=open(comfy / 'log.txt', 'w'), stderr=subprocess.STDOUT)
        if os.name == 'nt':
            threading.Thread(target=keep_room, args=(server,), daemon=True).start()
        for _ in range(120):
            if up():
                return server
            time.sleep(1)
        server.kill()
        sys.exit(f'ComfyUI did not come up: see {comfy / "log.txt"}')

    print(len(jobs), 'pictures', flush=True)
    server, died = serve(), 0
    try:
        while jobs:
            try:
                paint(jobs[0])
                jobs.pop(0)
            except OSError as error:
                # The server is gone (out of memory while it read a model): twice it is started again, then it is given up.
                server.kill()
                server.wait()
                died += 1
                if died > 2:
                    sys.exit(f'ComfyUI stopped three times ({error}): see {comfy / "log.txt"}; {free_gb():.1f} GB of memory are free')
                print(f'ComfyUI stopped, {free_gb():.1f} GB free: starting it again', flush=True)
                time.sleep(5)
                server = serve()
    finally:
        server.kill()
        server.wait()
        print(f'{time.time() - began:.0f} s', flush=True)


if __name__ == '__main__':
    main()
