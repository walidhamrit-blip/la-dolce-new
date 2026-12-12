import supabase from './db-client.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      const { id, slug, category_id, collection_id, search, status, featured } = req.query;
      let query = supabase.from('products').select('*').order('created_at', { ascending: false });
      if (id) query = query.eq('id', id);
      if (slug) query = query.eq('slug', slug);
      if (category_id) query = query.eq('category_id', parseInt(category_id));
      if (collection_id) query = query.eq('collection_id', parseInt(collection_id));
      if (status) query = query.eq('status', status);
      if (featured === 'true') query = query.eq('is_featured', true);
      if (search) query = query.or(`name.ilike.%${search}%,house.ilike.%${search}%,description.ilike.%${search}%`);
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const body = req.body;
      const { data, error } = await supabase.from('products').insert({
        name: body.name,
        slug: body.slug || body.name.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,''),
        description: body.description,
        short_description: body.short_description,
        category_id: body.category_id ? parseInt(body.category_id) : null,
        collection_id: body.collection_id ? parseInt(body.collection_id) : null,
        house: body.house,
        concentration: body.concentration,
        gender: body.gender,
        volume_ml: body.volume_ml ? parseInt(body.volume_ml) : null,
        price: parseFloat(body.price),
        compare_price: body.compare_price ? parseFloat(body.compare_price) : null,
        stock: parseInt(body.stock) || 0,
        sku: body.sku,
        status: body.status || 'active',
        is_featured: !!body.is_featured,
        is_new: !!body.is_new,
        is_bestseller: !!body.is_bestseller,
        images: body.images || [],
        notes_top: body.notes_top,
        notes_heart: body.notes_heart,
        notes_base: body.notes_base,
        rating: body.rating ? parseFloat(body.rating) : 4.8,
        reviews_count: body.reviews_count ? parseInt(body.reviews_count) : 0
      }).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ action: 'create', entity: 'product', entity_id: String(data.id), actor: body.actor || 'admin', details: { name: data.name } });
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const body = req.body;
      const { id, ...updates } = body;
      if (!id) return res.status(400).json({ error: 'id required' });
      const clean = {};
      const allowed = ['name','slug','description','short_description','category_id','collection_id','house','concentration','gender','volume_ml','price','compare_price','stock','sku','status','is_featured','is_new','is_bestseller','images','notes_top','notes_heart','notes_base','rating','reviews_count'];
      for (const k of allowed) if (k in updates) clean[k] = updates[k];
      if ('category_id' in clean && clean.category_id) clean.category_id = parseInt(clean.category_id);
      if ('collection_id' in clean && clean.collection_id) clean.collection_id = parseInt(clean.collection_id);
      if ('price' in clean) clean.price = parseFloat(clean.price);
      if ('compare_price' in clean && clean.compare_price) clean.compare_price = parseFloat(clean.compare_price);
      if ('stock' in clean) clean.stock = parseInt(clean.stock);
      if ('volume_ml' in clean && clean.volume_ml) clean.volume_ml = parseInt(clean.volume_ml);
      const { data, error } = await supabase.from('products').update(clean).eq('id', id).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ action: 'update', entity: 'product', entity_id: String(id), actor: body.actor || 'admin', details: clean });
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'id required' });
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      await supabase.from('audit_logs').insert({ action: 'delete', entity: 'product', entity_id: String(id), actor: 'admin', details: {} });
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('products api', err);
    return res.status(500).json({ error: err.message });
  }
}
