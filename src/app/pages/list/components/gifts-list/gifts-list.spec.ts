import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GiftsListComponent, UNCATEGORIZED_SECTION_ID } from './gifts-list';
import type { Gift } from '@shared/models/gift';
import type { GiftGroup } from '@shared/models/gift-group';
import type { CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormControl } from '@angular/forms';

/**
 * Tests unitaires du composant GiftsListComponent.
 * Vérifie le mode plat, les cartes accordéon par catégorie, le pliage en mémoire,
 * l'anti-spoiler, le masquage des contrôles d'édition pour les visiteurs non propriétaires
 * et la réorganisation par glisser-déposer ou au clavier.
 */
describe('GiftsListComponent', () => {
  let component: GiftsListComponent;
  let fixture: ComponentFixture<GiftsListComponent>;

  const mockGroups: GiftGroup[] = [
    { id: 'grp-1', list: 'l-1', name: 'Jeux de société', position: 0 },
    { id: 'grp-2', list: 'l-1', name: 'Lecture', position: 1 },
    { id: 'grp-empty', list: 'l-1', name: 'Vide', position: 2 },
  ];

  const mockGifts: Gift[] = [
    { id: 'g-1', list: 'l-1', group: 'grp-1', title: 'Sky Team', bought: true, buyerName: 'Maman' },
    { id: 'g-2', list: 'l-1', group: 'grp-1', title: 'Wingspan', bought: false },
    { id: 'g-3', list: 'l-1', group: 'grp-2', title: 'Blacksad', bought: true },
    { id: 'g-4', list: 'l-1', group: null, title: 'Chaussettes', bought: false },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GiftsListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GiftsListComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('gifts', [mockGifts[0], mockGifts[1]]);
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });

  it('should display the fill mode button when showFillMode is true', () => {
    fixture.componentRef.setInput('showFillMode', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('app-christmas-button');
    expect(button).toBeTruthy();
    expect(button?.textContent).toContain('Passer en mode « cadeaux achetés »');
  });

  it('should hide the fill mode button when showFillMode is false', () => {
    fixture.componentRef.setInput('showFillMode', false);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('app-christmas-button');
    expect(button).toBeNull();
  });

  it('should emit toggleFillMode when button is clicked', () => {
    fixture.componentRef.setInput('showFillMode', true);
    fixture.detectChanges();

    let emitted = false;
    component.toggleFillMode.subscribe(() => {
      emitted = true;
    });

    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector('app-christmas-button button') as HTMLButtonElement;
    button?.click();

    expect(emitted).toBe(true);
  });

  it('should hide drag handles, sort hint and edit/delete buttons for non-owners', () => {
    fixture.componentRef.setInput('isOwner', false);
    fixture.componentRef.setInput('fillMode', false);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).not.toContain('fais glisser');
    expect(el.querySelector('button[aria-label^="Déplacer "]')).toBeNull();
    expect(el.querySelector('button[aria-label^="Modifier "]')).toBeNull();
    expect(el.querySelector('button[aria-label^="Supprimer "]')).toBeNull();
  });

  it('should render flat list with no category header when groups is empty', () => {
    fixture.componentRef.setInput('isOwner', true);
    fixture.componentRef.setInput('groups', []);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).not.toContain('Sans catégorie');
    expect(el.textContent).not.toContain('Tout replier');
    expect(el.querySelector('button[aria-label^="Déplacer Sky Team"]')).toBeTruthy();
  });

  it('should hide gift drag handles while a gift is being edited', () => {
    fixture.componentRef.setInput('isOwner', true);
    fixture.componentRef.setInput('editingId', 'g-1');
    fixture.componentRef.setInput('editTitleControl', new FormControl('Sky Team', { nonNullable: true }));
    fixture.componentRef.setInput('editUrlControl', new FormControl<string | null>(null));
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('button[aria-label^="Déplacer "]')).toBeNull();
  });

  it('should show a drag handle on every gift and on every category except « Sans catégorie »', () => {
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.componentRef.setInput('gifts', mockGifts);
    fixture.componentRef.setInput('isOwner', true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('button[aria-label^="Déplacer la catégorie "]')).toHaveLength(3);
    expect(el.querySelectorAll('button[id^="gift-handle-"]')).toHaveLength(4);
    expect(component.giftDropListIds()).toEqual([
      'gift-drop-grp-1',
      'gift-drop-grp-2',
      'gift-drop-grp-empty',
      `gift-drop-${UNCATEGORIZED_SECTION_ID}`,
    ]);
    expect(el.querySelector('#gift-drop-grp-2')).toBeTruthy();
  });

  it('should emit giftMove with the target category when a gift is dropped in another category', () => {
    const moves: unknown[] = [];
    component.giftMove.subscribe((m) => moves.push(m));
    const source = { data: 'grp-1' };
    const target = { data: null };

    component.onGiftDrop({
      item: { data: mockGifts[0] },
      previousContainer: source,
      container: target,
      previousIndex: 0,
      currentIndex: 1,
    } as unknown as CdkDragDrop<string | null, string | null, Gift>);
    // Lâcher à la même place ne déclenche rien
    component.onGiftDrop({
      item: { data: mockGifts[0] },
      previousContainer: source,
      container: source,
      previousIndex: 0,
      currentIndex: 0,
    } as unknown as CdkDragDrop<string | null, string | null, Gift>);

    expect(moves).toEqual([{ giftId: 'g-1', groupId: null, toIndex: 1 }]);
  });

  it('should emit groupMove when a category is dropped at another index and keep « Sans catégorie » last', () => {
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.detectChanges();
    const moves: unknown[] = [];
    component.groupMove.subscribe((m) => moves.push(m));

    component.onGroupDrop({ item: { data: mockGroups[2] }, previousIndex: 2, currentIndex: 0 } as unknown as CdkDragDrop<
      unknown,
      unknown,
      GiftGroup
    >);

    expect(moves).toEqual([{ groupId: 'grp-empty', toIndex: 0 }]);
    expect(component.keepUncategorizedLast(2)).toBe(true);
    expect(component.keepUncategorizedLast(3)).toBe(false);
  });

  it('should move a gift and a category with arrow keys on their handle, within bounds', () => {
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.componentRef.setInput('gifts', mockGifts);
    fixture.componentRef.setInput('isOwner', true);
    fixture.detectChanges();
    const giftMoves: unknown[] = [];
    const groupMoves: unknown[] = [];
    component.giftMove.subscribe((m) => giftMoves.push(m));
    component.groupMove.subscribe((m) => groupMoves.push(m));

    const el = fixture.nativeElement as HTMLElement;
    const handle = el.querySelector('#gift-handle-g-2') as HTMLButtonElement;
    const up = new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true });
    handle.dispatchEvent(up);
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    (el.querySelector('#group-handle-grp-1') as HTMLButtonElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp' }),
    );
    (el.querySelector('#group-handle-grp-1') as HTMLButtonElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown' }),
    );

    expect(up.defaultPrevented).toBe(true);
    expect(giftMoves).toEqual([{ giftId: 'g-2', groupId: 'grp-1', toIndex: 0 }]);
    expect(groupMoves).toEqual([{ groupId: 'grp-1', toIndex: 1 }]);
  });

  it('should render separate accordion cards with uncategorized section and hide empty categories from visitors', () => {
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.componentRef.setInput('gifts', mockGifts);
    fixture.componentRef.setInput('isOwner', false);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Jeux de société');
    expect(el.textContent).toContain('Lecture');
    expect(el.textContent).toContain('Sans catégorie');
    expect(el.textContent).not.toContain('Vide');

    // En vue propriétaire, la catégorie vide est affichée
    fixture.componentRef.setInput('isOwner', true);
    fixture.detectChanges();
    expect(el.textContent).toContain('Vide');
    expect(el.textContent).toContain('Aucun cadeau dans cette catégorie.');
  });

  it('should collapse and expand categories in memory without touching localStorage', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.componentRef.setInput('gifts', mockGifts);
    fixture.componentRef.setInput('isOwner', false);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Sky Team');

    // Pliage d'une catégorie
    component.toggleSection('grp-1');
    fixture.detectChanges();
    expect(el.textContent).not.toContain('Sky Team');
    expect(el.textContent).toContain('Blacksad');

    // Tout replier puis tout déplier
    component.toggleAllSections();
    fixture.detectChanges();
    expect(component.allCollapsed()).toBe(true);
    expect(el.textContent).not.toContain('Blacksad');
    expect(el.textContent).not.toContain('Chaussettes');

    component.toggleAllSections();
    fixture.detectChanges();
    expect(component.allCollapsed()).toBe(false);
    expect(el.textContent).toContain('Sky Team');
    expect(component.isCollapsed(UNCATEGORIZED_SECTION_ID)).toBe(false);
    expect(setItemSpy).not.toHaveBeenCalled();
    setItemSpy.mockRestore();
  });

  it('should display bought counter on category headers only in fillMode for non-owners', () => {
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.componentRef.setInput('gifts', mockGifts);
    fixture.componentRef.setInput('isOwner', false);
    fixture.componentRef.setInput('fillMode', false);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).not.toContain('1/2 achetés');
    expect(el.textContent).not.toContain('1/1 achetés');

    fixture.componentRef.setInput('fillMode', true);
    fixture.detectChanges();
    expect(el.textContent).toContain('1/2 achetés');
    expect(el.textContent).toContain('1/1 achetés');

    // Sécurité anti-spoiler : même si fillMode était forcé à true pour un propriétaire, aucun compteur d'achat n'apparaît
    fixture.componentRef.setInput('isOwner', true);
    fixture.detectChanges();
    expect(el.textContent).not.toContain('1/2 achetés');
    expect(el.textContent).not.toContain('1/1 achetés');
  });

  it('should emit quickAddInGroup when owner clicks the + shortcut on a category header', () => {
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.componentRef.setInput('gifts', mockGifts);
    fixture.componentRef.setInput('isOwner', true);
    fixture.detectChanges();

    let emittedGroupId: string | null = null;
    component.quickAddInGroup.subscribe((id) => {
      emittedGroupId = id;
    });

    const el = fixture.nativeElement as HTMLElement;
    const addBtn = el.querySelector('button[aria-label="Ajouter un cadeau dans Jeux de société"]') as HTMLButtonElement;
    expect(addBtn).toBeTruthy();
    addBtn.click();

    expect(emittedGroupId).toBe('grp-1');
  });

  it('should exclude icon ligatures from browser translation in both flat and grouped modes', () => {
    // Une traduction automatique remplacerait le nom de ligature (ex. « edit ») et casserait l'icône.
    fixture.componentRef.setInput('groups', mockGroups);
    fixture.componentRef.setInput('gifts', mockGifts);
    fixture.componentRef.setInput('isOwner', true);
    fixture.detectChanges();

    const icons = (fixture.nativeElement as HTMLElement).querySelectorAll('.material-symbols-outlined');
    expect(icons.length).toBeGreaterThan(0);
    icons.forEach((icon) => expect(icon.getAttribute('translate')).toBe('no'));
  });

  it('should display optional description under gift title when present and expose edit textarea', () => {
    fixture.componentRef.setInput('gifts', [
      { id: 'g-desc', list: 'l-1', title: 'Tasse', description: 'Couleur vert sapin', bought: false },
      { id: 'g-plain', list: 'l-1', title: 'Livre', description: null, bought: false },
    ]);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Couleur vert sapin');

    // Passage en édition en ligne avec contrôle de description
    fixture.componentRef.setInput('isOwner', true);
    fixture.componentRef.setInput('editingId', 'g-desc');
    fixture.componentRef.setInput('editTitleControl', new FormControl('Tasse', { nonNullable: true }));
    fixture.componentRef.setInput('editDescriptionControl', new FormControl<string | null>('Couleur vert sapin'));
    fixture.componentRef.setInput('editUrlControl', new FormControl<string | null>(''));
    fixture.detectChanges();

    const editDesc = el.querySelector('#edit-description-g-desc') as HTMLTextAreaElement;
    expect(editDesc).toBeTruthy();
    expect(editDesc.value).toBe('Couleur vert sapin');
  });
});
