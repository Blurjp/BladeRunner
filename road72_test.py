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


def check_street(triangles, rooms=None, works=False, depot=None, cinema=False, salt=False):
    # Include all walkable floors, both shafts and lobby canopies. Also
    # preserve the three existing ground-floor entries at Gannet and Steps.
    zones = [
        ('south tower', -36.43,-23.57, -9.6,2.24, 41),
        ('north tower', -36.43,-23.57, 22.76,34.6, 41),
        ('crossing and bridge', -31.7,-28.3, -9.6,34.6, 23),
        ('bakery and laundry', -4.54,4.54, -5.59,30.55, 2.99),
        ('repair shop', 64,78, -7,.8, 2.99),
    ]
    if works:
        zones.append(('West Pier Lift Works', -90,-76, -7,1.9, 6.24))
    if cinema:
        zones.append(('Low Tide Cinema',-104.,-90.,23.25,32.,6.24))
    if salt:
        # Check the underside of the arch and the two actual interaction
        # positions with body clearance. The back counters are solid.
        zones += [
            ('Salt Steps entrance',-70.38,-67.62,23.32,30.08,2.48),
            ('Salt Steps gallery',-75.55,-62.45,25.36,30.24,2.48),
            ('Salt Steps nave',-70.98,-67.02,30.18,31.46,2.48),
        ]
    edges = [[-999,999],[-999,999]]
    ground = []
    pavement = []
    cinema_ground = []
    salt_ground = []
    count = 0
    for tri in triangles:
        count += 1
        x,y,z = zip(*tri)
        left,right,near,far = min(x),max(x),min(y),max(y)
        if max(z) <= .01:
            if salt and right >= -75.65 and left <= -62.35 and max(z) >= -.16:
                salt_ground.append((left,right,near,far,tri))
            if cinema and right >= -98.25 and left <= -95.75 and max(z) >= -.16:
                cinema_ground.append((left,right,near,far,tri))
            if works and right >= -84.25 and left <= -81.75 and max(z) >= -.16:
                pavement.append((left,right,-far,-near,[(a,-b,c) for a,b,c in reversed(tri)]))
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
    if works:
        check_works(pavement, depot)
    if cinema:
        check_cinema_floor(cinema_ground)
    if salt:
        check_salt_floor(salt_ground)
    return count


def check_salt_floor(ground):
    probes = 0
    for i in range(-31, 32):
        x = -69 + .2*i
        row = [(a, b, t) for l,r,a,b,t in ground if l-1e-5 <= x <= r+1e-5]
        for j in range(-26 if abs(i) <= 6 else 8, 130 if abs(i) <= 9 else 104):
            y = 25 + j*.05
            z = max((surface(x, y, tri) for a,b,tri in row if a-1e-5 <= y <= b+1e-5), default=-100)
            assert -.013 < z < .014, ('Salt Steps floor', x, y, z)
            probes += 1
    print('Salt Steps floor and door seam', probes, 'samples')


def check_cinema_floor(ground):
    # South pavement ends at y=25. Tile seams rest on a 1 cm mortar bed.
    for col in range(-10,11):
        x = -97+col*.1
        below = [(a,b,t) for l,r,a,b,t in ground if l-1e-5 <= x <= r+1e-5]
        for n in range(73):
            y = 25-n*.05
            h = max((surface(x,y,t) for a,b,t in below if a-1e-5 <= y <= b+1e-5), default=-100)
            assert -.012 < h < .035, ('cinema threshold',x,y,h)
    print('Low Tide Cinema | 1,533 pavement samples and a clear 14 m bay')


def check_works(pavement, depot):
    """Probe the sidewalk and optionally continue through to the counter."""
    if depot is not None:
        for tri in depot:
            points = [(x-83,y,z) for x,y,z in reversed(tri)]
            x,y,z = zip(*points)
            entry = min(x)<=-81.97 and max(x)>=-84.03 and min(y)<=3.85 and max(y)>=-3.66
            benches = min(x)<=-78.50 and max(x)>=-87.50 and min(y)<=3.75 and max(y)>=2.75
            if not (entry or benches):
                continue
            assert min(z) > 2.12 or max(z) < .035, ('workshop obstacle',points)
            if -.16 <= max(z) < .035:
                pavement.append((min(x),max(x),min(y),max(y),points))
    probes = 0
    tracks = [(i*20, -365, 385 if depot is not None else 0) for i in range(-5,6)]
    if depot is not None:
        # Inspect the lateral route past the desk to both instruments.
        tracks.extend((x,275,375) for x in range(-450,451,5) if abs(x)>100 or x%20)
    for offset,start,stop in tracks:
        x = -83+offset*.01
        below = [(a,b,t) for l,r,a,b,t in pavement if l-1e-5 <= x <= r+1e-5]
        for j in range(start,stop+1,5):
            y = j*.01
            h = max((surface(x,y,t) for a,b,t in below if a-1e-5 <= y <= b+1e-5), default=-100)
            assert -.012 < h < .035, ('workshop seam',x,y,h)
            probes += 1
    print(f'West Pier Lift Works: {probes} clear floor probes, depot included: {depot is not None}')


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
    reader.folder = Path(sys.argv[1]).absolute()
    street = reader.road.read_manifest(reader.folder)
    assert street['east_steps_open'] is True and street['open_towers'] is True
    def local_triangles(folder, name):
        from unittest.mock import patch
        with patch.object(reader, 'folder', folder), patch.object(reader.road, 'MODEL', name):
            for _,tri in reader.geometry():
                yield tri

    base = reader.folder.parent
    if base.name in ('WorksRoad', 'CinemaRoad', 'SaltRoad'):
        base = base.parent
    rooms, depot = base / 'Rooms', base / 'Depot'
    works = street.get('works_ue_cm') == [-8300, 0, 0]
    road = ([(x,-y,z) for x,y,z in pts] for _,pts in reader.geometry())
    count = check_street(road, local_triangles(rooms,'SM_Tower_Rooms') if rooms.is_dir() else None,
                         works,local_triangles(depot,'SM_Lift_Works') if works and depot.is_dir() else None,
                         cinema=street.get('cinema_ue_cm') == [-9700,-2500,0],
                         salt=street.get('salt_ue_cm') == [-6900,-2500,0])
    assert count == street['triangles']
