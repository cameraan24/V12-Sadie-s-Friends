import React, { useEffect, useState, useMemo } from 'react';
    import { supabase } from '../lib/supabaseClient';
    import { Order } from '../types';
    import { AlertCircle, CheckCircle, ChevronDown, ChevronUp, Package, Truck, XCircle, RefreshCw, Save, Search, Mail, Send, AlertTriangle, Hash } from 'lucide-react';

    const FULFILLMENT_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

    const statusConfig = {
      Processing: { icon: Package, color: 'bg-blue-100 text-blue-800', ring: 'ring-blue-500' },
      Shipped: { icon: Truck, color: 'bg-purple-100 text-purple-800', ring: 'ring-purple-500' },
      Delivered: { icon: CheckCircle, color: 'bg-green-100 text-green-800', ring: 'ring-green-500' },
      Cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800', ring: 'ring-red-500' },
    };

    const FULFILLMENT_STATUS_ORDER: { [key: string]: number } = {
      'Processing': 1,
      'Shipped': 2,
      'Delivered': 3,
      'Cancelled': 4,
    };

    type EmailStatus = 'idle' | 'sending' | 'sent' | 'error';

    const OrderCard: React.FC<{ order: Order, onStatusChange: () => void }> = ({ order, onStatusChange }) => {
      const [isExpanded, setIsExpanded] = useState(false);
      const [currentStatus, setCurrentStatus] = useState(order.fulfillment_status);
      const [trackingNumber, setTrackingNumber] = useState(order.tracking_number || '');
      const [isUpdating, setIsUpdating] = useState(false);
      const [error, setError] = useState<string | null>(null);
      const [emailStatus, setEmailStatus] = useState<EmailStatus>('idle');
      const [emailError, setEmailError] = useState<string | null>(null);

      const isChanged = currentStatus !== order.fulfillment_status || (currentStatus === 'Shipped' && trackingNumber !== (order.tracking_number || ''));

      const handleStatusUpdate = async () => {
        setIsUpdating(true);
        setError(null);
        setEmailStatus('idle');
        setEmailError(null);

        const originalStatus = order.fulfillment_status;

        const updatePayload: { fulfillment_status: string; tracking_number?: string | null } = {
          fulfillment_status: currentStatus,
        };

        if (currentStatus === 'Shipped') {
          updatePayload.tracking_number = trackingNumber || null;
        } else {
          updatePayload.tracking_number = null;
        }

        const { error: updateError } = await supabase
          .from('orders')
          .update(updatePayload)
          .eq('id', order.id);

        if (updateError) {
          setError(updateError.message);
          setCurrentStatus(originalStatus); // Revert on failure
        } else {
          // If status changed to 'Shipped' and it wasn't before, trigger email notification
          if (currentStatus === 'Shipped' && originalStatus !== 'Shipped') {
            setEmailStatus('sending');
            try {
              const { error: emailFuncError } = await supabase.functions.invoke('send-shipping-notification', {
                body: { orderId: order.id },
              });
              if (emailFuncError) throw new Error(emailFuncError.message);
              setEmailStatus('sent');
            } catch (err: any) {
              console.error('Failed to send shipping notification:', err);
              setEmailStatus('error');
              setEmailError(err.message || 'An unknown error occurred.');
            }
          }
          onStatusChange(); // Trigger refetch in parent
        }
        setIsUpdating(false);
      };

      const StatusIcon = statusConfig[currentStatus as keyof typeof statusConfig]?.icon || AlertCircle;

      const EmailStatusIndicator: React.FC<{ status: EmailStatus, error: string | null }> = ({ status, error }) => {
        if (status === 'idle' || !isExpanded) return null;

        const messages = {
          sending: { icon: <RefreshCw className="w-4 h-4 animate-spin" />, text: 'Sending notification...', color: 'text-blue-600' },
          sent: { icon: <CheckCircle className="w-4 h-4" />, text: 'Shipping notification sent.', color: 'text-green-600' },
          error: { icon: <AlertTriangle className="w-4 h-4" />, text: `Email failed: ${error}`, color: 'text-red-600' },
        };

        const current = messages[status as keyof typeof messages];
        if (!current) return null;

        return (
          <div className={`flex items-center gap-2 text-sm p-2 rounded-md mt-3 ${current.color.replace('text', 'bg')}-50`}>
            {current.icon}
            <span className={current.color}>{current.text}</span>
          </div>
        );
      };

      return (
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden transition-shadow duration-300 hover:shadow-md">
          <div className="p-4 grid grid-cols-1 md:grid-cols-5 gap-4 items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
            <div className="md:col-span-2">
              <p className="font-semibold text-gray-800">{order.customer_name || order.customer_email || 'N/A'}</p>
              <p className="text-sm text-gray-500">{order.customer_email}</p>
              <p className="text-xs text-gray-400 mt-1">ID: {order.id}</p>
            </div>
            <div>
              <p className="font-medium text-gray-800">${(order.total_price ?? 0).toFixed(2)}</p>
              <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`capitalize px-2.5 py-1 text-xs font-medium rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                Payment: {order.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium rounded-full ${statusConfig[currentStatus as keyof typeof statusConfig]?.color}`}>
                <StatusIcon size={14} />
                <span>{currentStatus}</span>
              </div>
              <button className="p-1 text-gray-500 hover:text-gray-800">
                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>
          </div>

          {isExpanded && (
            <div className="p-4 border-t bg-gray-50/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Order Items</h4>
                  <div className="space-y-3">
                    {order.order_items.map(item => (
                      <div key={item.id} className="flex items-center gap-3">
                        <img src={item.products?.images[0]} alt={item.products?.name} className="w-14 h-14 object-cover rounded-md bg-gray-100" />
                        <div>
                          <p className="font-medium text-gray-800">{item.products?.name}</p>
                          <p className="text-sm text-gray-600">Qty: {item.quantity} &bull; ${(item.price_at_purchase ?? 0).toFixed(2)} each</p>
                          {item.color && <p className="text-sm text-gray-500">Color: {item.color}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Shipping Address</h4>
                  <div className="text-sm text-gray-600 bg-white p-3 rounded-md border">
                    {order.shipping_address && order.shipping_address.line1 ? (
                      <>
                        <p className="font-semibold">{order.customer_name}</p>
                        <p>{order.shipping_address.line1}</p>
                        {order.shipping_address.line2 && <p>{order.shipping_address.line2}</p>}
                        <p>
                          {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
                        </p>
                        <p>{order.shipping_address.country}</p>
                      </>
                    ) : (
                      <p className="text-gray-500">No shipping address provided.</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-semibold text-gray-700 mb-3">Update Fulfillment</h4>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <div className="flex flex-wrap gap-2">
                      {FULFILLMENT_STATUSES.map(status => {
                        const config = statusConfig[status as keyof typeof statusConfig];
                        const Icon = config?.icon || AlertCircle;
                        const isActive = currentStatus === status;
                        return (
                          <button
                            key={status}
                            onClick={() => setCurrentStatus(status)}
                            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md border transition-all duration-200 ${
                              isActive
                                ? `${config?.color} border-transparent ring-2 ring-offset-1 ${config?.ring}`
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                            }`}
                          >
                            <Icon size={16} />
                            {status}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {currentStatus === 'Shipped' && (
                    <div>
                      <label htmlFor={`tracking-${order.id}`} className="block text-sm font-medium text-gray-700 mb-2">Tracking Number</label>
                      <div className="relative">
                        <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          id={`tracking-${order.id}`}
                          type="text"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          placeholder="Enter tracking number..."
                          className="block w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                        />
                      </div>
                    </div>
                  )}

                  {isChanged && (
                    <div className="flex items-center gap-4">
                      <button
                        onClick={handleStatusUpdate}
                        disabled={isUpdating}
                        className="flex items-center justify-center px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors"
                      >
                        {isUpdating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5 mr-2" /> Save Changes</>}
                      </button>
                    </div>
                  )}
                </div>
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                <EmailStatusIndicator status={emailStatus} error={emailError} />
              </div>
            </div>
          )}
        </div>
      );
    };

    const AdminOrders: React.FC = () => {
      const [orders, setOrders] = useState<Order[]>([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState<string | null>(null);
      const [filterQuery, setFilterQuery] = useState('');
      const [sortBy, setSortBy] = useState('created_at_desc');

      const fetchOrders = async () => {
        setLoading(true);
        setError(null);
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(*, products(name, images))')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching orders:', error);
          setError(error.message);
        } else {
          setOrders(data as Order[]);
        }
        setLoading(false);
      };

      useEffect(() => {
        fetchOrders();
      }, []);

      const filteredAndSortedOrders = useMemo(() => {
        let processedOrders = [...orders];

        if (filterQuery) {
          const lowercasedQuery = filterQuery.toLowerCase();
          processedOrders = processedOrders.filter(order =>
            order.customer_name?.toLowerCase().includes(lowercasedQuery) ||
            order.customer_email?.toLowerCase().includes(lowercasedQuery) ||
            order.id.toLowerCase().includes(lowercasedQuery)
          );
        }

        const [sortKey, sortDir] = sortBy.split('_');

        processedOrders.sort((a, b) => {
          let valA: any, valB: any;

          switch (sortKey) {
            case 'total':
              valA = a.total_price;
              valB = b.total_price;
              break;
            case 'status':
              valA = FULFILLMENT_STATUS_ORDER[a.fulfillment_status] || 99;
              valB = FULFILLMENT_STATUS_ORDER[b.fulfillment_status] || 99;
              break;
            default: // created_at
              valA = new Date(a.created_at).getTime();
              valB = new Date(b.created_at).getTime();
              break;
          }

          if (valA < valB) return sortDir === 'asc' ? -1 : 1;
          if (valA > valB) return sortDir === 'asc' ? 1 : -1;
          return 0;
        });

        return processedOrders;
      }, [orders, filterQuery, sortBy]);

      if (loading) {
        return <div className="flex justify-center items-center h-full"><RefreshCw className="w-8 h-8 text-gray-500 animate-spin" /></div>;
      }

      if (error) {
        return <div className="text-red-500 bg-red-50 p-4 rounded-md">Error loading orders: {error}</div>;
      }

      return (
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 font-header">Order Management</h1>
              <p className="text-gray-600 mt-1">View and update customer orders.</p>
            </div>
            <button onClick={fetchOrders} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="filter" className="block text-sm font-medium text-gray-700 mb-1">Filter by Customer</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    id="filter"
                    type="text"
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    placeholder="Search by name, email, or order ID..."
                    className="block w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="sort" className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-pink-500 focus:border-pink-500"
                >
                  <option value="created_at_desc">Date (Newest First)</option>
                  <option value="created_at_asc">Date (Oldest First)</option>
                  <option value="total_desc">Value (High to Low)</option>
                  <option value="total_asc">Value (Low to High)</option>
                  <option value="status_asc">Status (Progress)</option>
                  <option value="status_desc">Status (Reverse Progress)</option>
                </select>
              </div>
            </div>
          </div>

          {filteredAndSortedOrders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border">
              <h3 className="text-xl font-medium text-gray-800">No matching orders found</h3>
              <p className="text-gray-500 mt-2">
                {orders.length > 0 ? "Try adjusting your filter." : "New orders will appear here as they are placed."}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAndSortedOrders.map(order => (
                <OrderCard key={order.id} order={order} onStatusChange={fetchOrders} />
              ))}
            </div>
          )}
        </div>
      );
    };

    export default AdminOrders;
