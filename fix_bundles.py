from pathlib import Path

ROOT = Path('/home/ubuntu/racing-fix/racing-game-main')
for name in ['dist/assets/game-villages-v2.js', 'racing-game-main 2/dist/assets/game-villages-v2.js']:
    path = ROOT / name
    source = path.read_text()
    start = source.index('function hardenPts(def) {')
    end = source.index('\nfunction abilityFor', start)
    replacement = '''function hardenPts(def) {
  // Keep authored course points intact. Artificial midpoint offsets previously
  // introduced sudden lateral and vertical kinks on long straights.
  return def.pts.map((point) => [...point]);
}'''
    source = source[:start] + replacement + source[end:]
    old = '''    function tree(x, z, size) {
      const y = heightAt(x, z);'''
    new = '''    function tree(x, z, size) {
      // Anchor the trunk to the highest nearby terrain sample. On slopes this
      // prevents the base from clipping into the uphill side or appearing to float
      // because the tree footprint is wider than a single terrain sample.
      const y = Math.max(
        heightAt(x, z),
        heightAt(x - 0.75, z), heightAt(x + 0.75, z),
        heightAt(x, z - 0.75), heightAt(x, z + 0.75),
      );'''
    if old not in source:
        raise SystemExit(f'Could not find tree anchor in {name}')
    source = source.replace(old, new, 1)
    path.write_text(source)
    print(f'patched {name}')
