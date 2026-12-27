"""Run python -B road72_test.py path/to/Boulevard to audit the actual road GLB.

The Blender exporter also uses check_street on FBX and GLB reimports.
Input triangles are world-space Blender metres relative to Gannet.
"""
from pathlib import Path
import sys


def surface(x, y, tri):
    """Vertical ray through an upward-facing triangle."""
    (u,v,w), (a,b,c), (d,e,f) = tri
    det = (a-u)*(e-v)-(b-v)*(d-u)
    if det > 1e-9:
        i = ((x-u)*(e-v)-(y-v)*(d-u))/det
        j = ((a-u)*(y-v)-(b-v)*(x-u))/det
        if min(i,j,1-i-j) >= -1e-5:
            return w+i*(c-w)+j*(f-w)
    return -100


def check_street(triangles, rooms=None):
    # Include all walkable floors, both shafts and lobby canopies. Also
    # preserve the three existing ground-floor entries at Gannet and Steps.
    zones = [
        ('south tower', -36.43,-23.57, -9.6,2.24, 41),
        ('north tower', -36.43,-23.57, 22.76,34.6, 41),
        ('crossing and bridge', -31.7,-28.3, -9.6,34.6, 23),
        ('bakery and laundry', -4.54,4.54, -5.59,30.55, 2.99),
        ('repair shop', 64,78, -7,.8, 2.99),
    ]
    edges = [[-999,999],[-999,999]]
    ground = []
    count = 0
    for tri in triangles:
        count += 1
        x,y,z = zip(*tri)
        left,right,near,far = min(x),max(x),min(y),max(y)
        if max(z) <= .01:
            if right >= -31.5 and left <= -28.5 and max(z) >= -.16:
                ground.append((left,right,near,far,tri))
            continue
        for i,(label,a,b,c,d,height) in enumerate(zones):
            if min(z) >= height or near > d or far < c:
                continue
            if right >= a and left <= b:
                raise AssertionError(f'{label} obstructed by {tri}')
            if i < 2:
                if right < a:
                    edges[i][0] = max(edges[i][0],right)
                else:
                    edges[i][1] = min(edges[i][1],left)
    widths = [round(r-l,3) for l,r in edges]
    assert widths == [12.88,12.88], edges
    # The tower floor reaches 20 cm past the sidewalk seam on either side.
    # Leave only the recessed mortar under it to avoid flickering surfaces.
    for a,b,c,d,tri in ground:
        if a < -28.75 and b > -31.25 and (c < .199 or d > 24.801):
            assert max(p[2] for p in tri) < -.005, ('duplicate lobby floor', tri)
    # Each track across both thresholds includes the two 44 cm ramps.
    # Paint and the lamps at the edges are up to 1 cm above the ground.
    error = 0
    samples = 0
    for i in range(7):
        x = -31.5 + i*.5
        below = [(a,b,t) for l,r,a,b,t in ground if l-1e-5 <= x <= r+1e-5]
        for j in range(501):
            y = j*.05
            h = max((surface(x,y,t) for a,b,t in below if a-1e-5 <= y <= b+1e-5), default=-100)
            target = -.14*max(0,min(1,(y-3.68)/.44,(20.83-y)/.44))
            assert abs(h-target) < .012, (x,y,h,target)
            samples += 1
            error = max(error,abs(h-target))
    print(f'Bell Road: {count} triangles, tower openings {widths} m, {samples} ground probes, '
          f'max floor deviation {error*1000:.2f} mm')
    if rooms is not None:
        check_lobbies(ground, rooms)
    return count


def check_lobbies(ground, triangles):
    """Test both meshes at the actual UE placement along the legal lobby routes."""
    for tri in triangles:
        points = [(x-30,12.5-y,z) for x,y,z in tri]
        x,y,z = zip(*points)
        if min(x)>-28.75 or max(x)<-31.25 or min(y)>30.65 or max(y)<-5.65:
            continue
        assert min(z) > 2.1 or max(z) < .02, ('lobby obstacle',points)
        if -.16 <= max(z) < .02:
            ground.append((min(x),max(x),min(y),max(y),points))
    probes = 0
    for i in range(-5,6):
        x = -30+i*.25
        below = [(a,b,t) for l,r,a,b,t in ground if l-1e-5 <= x <= r+1e-5]
        for j in range(-565,71,5):
            for y in (j*.01, 25-j*.01):
                h = max((surface(x,y,t) for a,b,t in below if a-1e-5 <= y <= b+1e-5), default=-100)
                assert abs(h) < .012, ('lobby seam',x,y,h)
                probes += 1
    print(f'Combined tower and road GLBs: {probes} floor probes from both sidewalks to lift lobbies')


if __name__ == '__main__':
    sys.path.insert(0, str(Path(__file__).resolve().parent / 'Gannet67'))
    import import_road69_test as reader
    reader.folder = Path(sys.argv[1]).resolve()
    street = reader.road.read_manifest(reader.folder)
    assert street['east_steps_open'] is True and street['open_towers'] is True
    def tower_triangles():
        from unittest.mock import patch
        with patch.object(reader, 'folder', rooms), patch.object(reader.road, 'MODEL', 'SM_Tower_Rooms'):
            for _,tri in reader.geometry():
                yield tri

    rooms = reader.folder.parent / 'Rooms'
    road = ([(x,-y,z) for x,y,z in pts] for _,pts in reader.geometry())
    count = check_street(road, tower_triangles() if rooms.is_dir() else None)
    assert count == street['triangles']
