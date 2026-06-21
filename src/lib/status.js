export const ORDER_STATUS_OPTIONS = ['processing', 'weaving', 'quality_check', 'shipped', 'delivered'];

export const ORDER_STATUS_COLORS = {
  processing:    'bg-gold/10 text-gold border border-gold/20',
  weaving:       'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  quality_check: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  shipped:       'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  delivered:     'bg-green-500/10 text-green-400 border border-green-500/20',
};

export const ORDER_STATUS_LABELS = {
  processing: 'Processing',
  weaving: 'Weaving',
  quality_check: 'Quality Check',
  shipped: 'Shipped',
  delivered: 'Delivered',
};

export const ORDER_STATUS_HEX = {
  processing: '#D4AF37',
  weaving: '#A78BFA',
  quality_check: '#FB923C',
  shipped: '#60A5FA',
  delivered: '#34D399',
};

export const REVIEW_STATUS_APPROVED = 'approved';

export const BESPOKE_STATUS_OPTIONS = ['new', 'contacted', 'in_progress', 'completed', 'declined'];

export const BESPOKE_STATUS_COLORS = {
  new:         'bg-gold/10 text-gold border border-gold/20',
  contacted:    'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  in_progress:  'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  completed:    'bg-green-500/10 text-green-400 border border-green-500/20',
  declined:     'bg-red-500/10 text-red-400 border border-red-500/20',
};
