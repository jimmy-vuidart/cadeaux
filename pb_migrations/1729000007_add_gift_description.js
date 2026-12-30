/**
 * Migration PocketBase ajoutant un champ de description optionnel sur les cadeaux.
 * Permet au propriétaire d'ajouter un petit message de précision sous chaque article.
 */

migrate((app) => {
  const gifts = app.findCollectionByNameOrId('gifts');

  if (!gifts.fields.getByName('description')) {
    gifts.fields.add(
      new TextField({
        name: 'description',
        required: false,
        max: 500,
      }),
    );
    app.save(gifts);
  }
}, (app) => {
  // Rollback : retrait du champ description sur gifts
  try {
    const gifts = app.findCollectionByNameOrId('gifts');
    gifts.fields.removeByName('description');
    app.save(gifts);
  } catch {}
});
