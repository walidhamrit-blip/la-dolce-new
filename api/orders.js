import supabase from './db-client.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      const { id, status, customer_id } = req.query;
      let q = supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (id) q = q.eq('id', id);
      if (status) q = q.eq('status', status);
      if (customer_id) q = q.eq('customer_id', parseInt(customer_id));
      const { data, error } = await q;
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { customer_name, customer_email, customer_phone, shipping_address, items, subtotal, shipping, total } = req.body;
      const order_number = 'LDM-' + Date.now().toString().slice(-8) + '-' + Math.floor(Math.random()*900+100);
      // create or find customer
      let customer_id = null;
      if (customer_email) {
        const { data: existing } = await supabase.from('customers').select('*').eq('email', customer_email).limit(1);
        if (existing && existing.length) {
          customer_id = existing[0].id;
          await supabase.from('customers').update({ orders_count: (existing[0].orders_count||0)+1, total_spent: parseFloat(existing[0].total_spent||0)+parseFloat(total) }).eq('id', customer_id);
        } else {
          const { data: newCust } = await supabase.from('customers').insert({ email: customer_email, name: customer_name, phone: customer_phone, address: typeof shipping_address==='string'? shipping_address : JSON.stringify(shipping_address) }).select().single();
          if (newCust) customer_id = newCust.id;
        }
      }
      const { data, error } = await supabase.from('orders').insert({
        order_number, customer_id, customer_name, customer_email, status: 'en_attente', payment_status: 'en_attente', total: parseFloat(total), subtotal: parseFloat(subtotal), shipping: parseFloat(shipping||0), items, shipping_address
      }).select().single();
      if (error) throw error;
      // decrement stock
      if (Array.isArray(items)) {
        for (const it of items) {
          const { data: prod } = await supabase.from('products').select('stock').eq('id', it.id).single();
          if (prod) await supabase.from('products').update({ stock: Math.max(0, (prod.stock||0) - (it.qty||1)) }).eq('id', it.id);
        }
      }
      await supabase.from('audit_logs').insert({ action: 'create', entity: 'order', entity_id: String(data.id), actor: customer_email||'guest', details: { order_number, total } });
      return res.status(201).json(data);
    }
    if (req.method === 'PUT') {
      const { id, status, payment_status } = req.body;
      const updates = {};
      if (status) updates.status = status;
      if (payment_status) updates.payment_status = payment_status;
      const { data, error } = await supabase.from('orders').update(updates).eq('id', id).select().single();
      if (error) throw error;
      await supabase.from('audit_logs').insert({ action: 'update', entity: 'order', entity_id: String(id), actor: 'admin', details: updates });
      return res.status(200).json(data);
    }
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) { console.error(err); return res.status(500).json({ error: err.message }); }
}
